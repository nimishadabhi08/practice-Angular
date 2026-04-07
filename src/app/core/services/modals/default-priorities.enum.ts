import { Priority } from "./priority.enum";

/**
 * Describes a default enumeration of common modals and its priorities.
 * 
 * This is the recommended way to use the priority value of modals since
 * it can be a known value.
 */
export enum DefaultPriorities {
  ENTER_ENCRYPTION_KEY = Priority.HIGH + 1,
  INTERCEPTOR_ERROR = Priority.HIGH + 2,
  INTEGRATION_TESTING_ERROR = Priority.HIGH + 3,

  STATIC_DYNAMIC_MENU = Priority.MEDIUM + 9,
  REQUEST_ACCESS = Priority.MEDIUM + 10,
  REQUEST_ACCESS_RESULT = Priority.MEDIUM + 11,

  CONFIRM_NOTES_DRAFT = Priority.LOW + 10,
  LOCAL_CREDENTIALS_NOTES = Priority.LOW + 9,
  CREDENTIALS_NOTES = Priority.LOW + 8,
  LOCAL_CREDENTIALS_NOTES_DETAILS = Priority.LOW + 7,
  SHOW_NOTES = Priority.LOW + 6,
  SHOW_EDGE_MESSAGE = Priority.LOW + 5,
  GENERATED_REPORT_MESSAGE = Priority.LOW + 4,
  ACCESS_PASSWORD_REASON = Priority.HIGH + 4,
  TWOFA_INPUT_PROMPT = Priority.HIGH + 5,
  SHOW_REFRESH_NOTES = Priority.LOW + 13
}
