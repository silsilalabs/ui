import type { MessageCatalog } from './types.js';

export const en = {
  // Validation
  'validation.required': 'This field is required.',
  'validation.tooShort': {
    one: 'Enter at least {min} character.',
    other: 'Enter at least {min} characters.',
  },
  'validation.tooLong': {
    one: 'Enter no more than {max} character.',
    other: 'Enter no more than {max} characters.',
  },
  'validation.invalidEmail': 'Enter a valid email address.',
  'validation.invalidAmount': 'Enter a valid amount.',
  'validation.invalidDate': 'Enter a valid date.',
  'validation.outOfRange': 'Enter a value between {min} and {max}.',
  'validation.minValue': 'Enter a value of at least {min}.',
  'validation.maxValue': 'Enter a value no greater than {max}.',
  'validation.passwordMismatch': 'Passwords do not match.',

  // Network & sign-in
  'error.network.offline': 'You are offline. Changes will sync once you reconnect.',
  'error.network.timeout': 'The request timed out. Please try again.',
  'error.network.server': 'Something went wrong on our side. Please try again.',
  'error.generic': 'Something went wrong. Please try again.',
  'auth.sessionExpired': 'Your session expired. Sign in again to continue.',
  'auth.signInLinkSent': 'Check {email} for your sign-in link.',
  'auth.signInFailed': 'Sign-in did not complete. Please try again.',
  'auth.signInTitle': 'Sign in to {app}',
  'auth.signInHint': 'We will email you a sign-in link. No password needed.',
  'auth.emailLabel': 'Email',
  'auth.emailPlaceholder': 'you@example.com',
  'auth.passwordLabel': 'Password',
  'auth.sendLink': 'Email me a sign-in link',
  'auth.sending': 'Sending…',
  'auth.signIn': 'Sign in',
  'auth.continueWithGoogle': 'Continue with Google',
  'auth.orWithEmail': 'or with your email',
  'auth.signOut': 'Sign out',
  'auth.checkEmailTitle': 'Check your email',
  'auth.checkEmailBody':
    'We sent a sign-in link to {email}. Open it on this device to continue in {app}.',
  'auth.tryDifferentEmail': 'Use a different email',

  // Success & actions
  'status.saved': 'Saved.',
  'status.deleted': 'Deleted.',
  'status.copied': 'Copied to clipboard.',
  'action.undo': 'Undo',
  'action.retry': 'Try again',
  'action.dismiss': 'Dismiss',
  'action.close': 'Close',
  'action.cancel': 'Cancel',
  'action.confirm': 'Confirm',
  'action.save': 'Save',
  'action.delete': 'Delete',
  'action.clearAll': 'Clear all',
  'action.back': 'Back',
  'action.more': 'More',
  'action.moreFilters': 'More filters',
  'action.showPassword': 'Show password',
  'action.hidePassword': 'Hide password',
  'action.copy': 'Copy',
  'action.copied': 'Copied',

  // Confirm dialogs
  'confirm.delete.title': 'Delete this item?',
  'confirm.delete.body': 'This action cannot be undone.',
  'confirm.delete.confirm': 'Delete',
  'confirm.discard.title': 'Discard unsaved changes?',
  'confirm.discard.body': 'Any edits you made on this screen will be lost.',
  'confirm.discard.confirm': 'Discard changes',
  'confirm.signOut.title': 'Sign out of {app}?',
  'confirm.signOut.body': 'You can sign back in at any time to access your {appFull} data.',
  'confirm.signOut.confirm': 'Sign out',

  // Empty states
  'empty.noResults.title': 'No results',
  'empty.noResults.body': 'Try a different search term or check your spelling.',
  'empty.nothingHere.title': 'Nothing here yet',
  'empty.nothingHere.body': 'Items you add will appear here.',
  'empty.noFilterMatches.title': 'No matches for these filters',
  'empty.noFilterMatches.body': 'Clear or adjust your filters to see more items.',
  'empty.notFound.title': 'Not found',
  'empty.notFound.body': 'This item may have been moved or deleted.',

  // Loading & chrome
  'loading.default': 'Loading…',
  'loading.saving': 'Saving…',
  'loading.checking': 'Checking…',
  'nav.main': 'Main navigation',
  'nav.bottom': 'Bottom navigation',
  'nav.breadcrumb': 'Breadcrumb',
  'nav.skipToContent': 'Skip to content',
  'nav.more': 'More',
  'nav.footer': 'Footer',
  'theme.switchToLight': 'Switch to light theme',
  'theme.switchToDark': 'Switch to dark theme',

  // Counted / pluralized UI strings
  'filter.activeCount': {
    zero: 'No active filters',
    one: '{count} active filter',
    other: '{count} active filters',
  },
  'table.selectedCount': {
    zero: 'None selected',
    one: '{count} selected',
    other: '{count} selected',
  },
  'pagination.pageOf': 'Page {page} of {total}',
  'pagination.previous': 'Previous',
  'pagination.next': 'Next',

  // Input & control labels
  'input.selectPlaceholder': 'Select an option',
  'input.searchPlaceholder': 'Search…',
  'input.clear': 'Clear',
  'input.removeItem': 'Remove {item}',
  'input.increment': 'Increase',
  'input.decrement': 'Decrease',
  'input.customColor': 'Custom colour',
  'input.pickColor': 'Choose a colour',
  'input.fileDropTitle': 'Drop files here or choose from device',
  'input.fileDropButton': 'Choose file',
  'input.fileTooLarge': 'File exceeds the maximum allowed size.',
  'input.noFileChosen': 'No file chosen',
  'input.tagPlaceholder': 'Add a tag…',
  'error.title': 'Something went wrong',
  'error.offlineTitle': 'You are offline',

  // Dates, periods, tables & sorting
  'date.pickDate': 'Choose date',
  'date.previousPeriod': 'Previous period',
  'date.nextPeriod': 'Next period',
  'period.month': 'Month',
  'period.quarter': 'Quarter',
  'period.quarterLabel': 'Q{quarter}',
  'period.year': 'Year',
  'period.current': 'Current',
  'table.selectAll': 'Select all rows',
  'table.selectRow': 'Select row',
  'chart.roleDescription': 'chart',
  'sort.label': 'Sort by',

  // Accessibility labels
  'a11y.required': 'Required',
  'a11y.optional': 'Optional',
  'a11y.notifications': 'Notifications',
  'a11y.opensInNewTab': '(opens in a new tab)',
  'a11y.code': 'Code',
  'a11y.moreAvatars': {
    one: '{count} more person',
    other: '{count} more people',
  },
  'a11y.newNotifications': {
    zero: 'No new notifications',
    one: '{count} new notification',
    other: '{count} new notifications',
  },
} as const satisfies MessageCatalog;

export type BuiltinMessageKey = keyof typeof en;
