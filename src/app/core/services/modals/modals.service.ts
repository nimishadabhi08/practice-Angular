import { Injectable, OnDestroy } from '@angular/core';
import { uniqueId } from 'lodash';
import { Observable, ReplaySubject, Subscription } from 'rxjs';
import Swal, { SweetAlertOptions, SweetAlertResult } from 'sweetalert2';
import { Priority } from './priority.enum';

/**
 * Describes the general queue item, along with its configuration, priority and identifier.
 */
export interface QueueItem {
  config: SweetAlertOptions,
  priority: number;
  id: string;
}

/**
 * Indicates the execution result from a finished alert.
 */
export interface ExecutionResult {
  canceled: boolean;
  success: boolean;
  id: string;
  priority: number;
}

@Injectable({
  providedIn: 'root'
})
export class ModalsService implements OnDestroy {
  private subscriptions = new Subscription();

  // This is the main queue of the alert options.
  private queue: QueueItem[] = [];
  private current: QueueItem = null;
  private currentAlert: any = null;

  // Observable that indicates the completion of an alert, along with its result and its context.
  complete$ = new ReplaySubject<{ result: SweetAlertResult, context: ExecutionResult }>();

  constructor() {
    this.processQueue();
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  /**
   * This function will observe for complete changes to continue dispatching alerts
   * until the queue is empty.
   */
  private processQueue() {
    const sub = this.complete$.subscribe(({ result, context }) => {
      // An alert has been completed, popout from the queue
      const index = this.queue.findIndex(i => i.id === context.id);
      if (index >= 0) {
        this.queue.splice(index, 1);
      }

      // Continue with next queue item
      if (this.queue && this.queue.length > 0) {
        this.makeCurrentAndSubscribe(this.queue[0]);
      }
      else {
        sub.unsubscribe();
      }
    });
    this.subscriptions.add(sub);
  }

  /**
   * Update the current object and alert configuration, and lastly subscribe to the current alert execution.
   * 
   * @param queueItem is the queue item configuration for this modal
   */
  private makeCurrentAndSubscribe(queueItem: QueueItem) {
    // Create new alert promise and update current configuration
    this.currentAlert = this.makeCancelable(Swal.fire(queueItem.config));
    this.current = queueItem;

    // Subscribe to the execution of the new Alert
    this.currentAlert
      .then((response) => this.complete$.next({ result: response, context: { canceled: false, success: true, id: queueItem.id, priority: queueItem.priority } }))
      .catch(response => {
        // Emit only when it is not cancelled
        if (response.canceled || response.canceled === false) {
          this.complete$.next({ result: response, context: { canceled: true, success: false, id: queueItem.id, priority: queueItem.priority } });
        }
      });
  }

  /**
   * Enqueues an alert with custom configuration. It expects priority and id parameters to be
   * passed down, but priority and configuration are the only required as the id is generated
   * internally.
   * 
   * It is recommended to use the {@link ./priority.enum.ts} enum for enqueue an alert and check
   * the count of the queue items.
   * 
   * @param config is the configuration for the sweet alert
   * @param priority is the priority of this modal
   * @param id is its id
   * @returns an Observable that will complete with the result from the alert.
   */
  public enqueue(config: SweetAlertOptions, priority: number = 0, id?: string, management = false) {
    if (!id) {
      id = uniqueId();
    }

    const queueItem = {
      config,
      priority,
      id,
    };

    if (this.queue.find(i => i.id === id)) {
      if (management) {
        this.makeCurrentAndSubscribe(queueItem);
        return;
      }
      else
        return null;
    }
  
    this.queue.push(queueItem);

    // Sort by priority order
    this.sortQueue();

    if (this.queue && this.queue.length > 0) {
      // Current step should change because it is not the first in the queue, notify and update
      if (this.current && this.current.id !== this.queue[0].id) {
        const newCurrent = this.queue[0];

        // Enqueue again in the list and cancel
        this.queue.push(this.current);
        this.currentAlert.cancel();
        
        // Sort the queue again
        this.sortQueue();

        this.makeCurrentAndSubscribe(newCurrent);
      }
      else {
        // Create new alert promise and update current configuration
        this.makeCurrentAndSubscribe(queueItem);
      }
    }

    return new Observable<{ result: SweetAlertResult, context: ExecutionResult }>(subscriber => {
      const sub = this.complete$.subscribe(res => {
        if (res.context.id === id && res.context.canceled === false) {
          subscriber.next(res);
          subscriber.complete();
          sub.unsubscribe();
        }
      });
    })
  }

  /**
   * Wraps a Promise object to include a cancel function for aborting its execution.
   * 
   * @param promise is the promise that should be cancelled
   * @returns a Promise construct with an additional method called cancel(), that can be called anytime
   * to cancel the promise execution.
   */
  private makeCancelable(promise): any {
    let rejectFn;

    const wrappedPromise: any = new Promise((resolve, reject) => {
      rejectFn = reject;

      Promise.resolve(promise)
          .then(resolve)
          .catch(reject);
    });

    wrappedPromise.cancel = () => {
      rejectFn({ canceled: true });
    };

    return wrappedPromise;
  };

  /**
   * Sort the queue by priority number.
   */
  private sortQueue() {
    this.queue.sort((a, b) => {
      if (a.priority < b.priority) return -1;
      if (a.priority > b.priority) return 1;
      else return 0;
    });
  }

  /**
   * Returns the number of alerts in the queue.
   * 
   * @returns the queue size
   */
  public count() {
    if (this.queue) {
      return this.queue.length;
    }
    else {
      return 0;
    }
  }

  /**
   * Gets the current alert priority.
   * 
   * @returns the current priority if it exists. Otherwise it will return 0;
   */
  public getCurrentPriority() {
    if (this.current) {
      return this.current.priority;
    }
    else {
      return 0;
    }
  }

  /**
   * Gets a default priority number for a given Priority value.
   * It will return a default value of 80 + queue.count() value if parameter is not provided.
   * 
   * @param priority is the base priority to check
   * @returns a value that includes the recommended priority.
   */
  public getPriority(priority: Priority = Priority.INFORMATIVE) {
    let priorityBase = 0;

    priorityBase = priority + this.count();
    return priorityBase;
  }

  /**
   * Gets if the queue contains an element with a given priority.
   * 
   * @param priority is the priority number to check
   * @returns true if queue item with that priority is found, otherwise false.
   */
  public queueContainsPriority(priority: number) {
    const item = this.queue.find(i => i.priority === priority);
    return item ? true : false;
  }
}
