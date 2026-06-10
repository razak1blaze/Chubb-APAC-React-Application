// English locale string values
export const en = {
  common: {
    loading: 'Loading...',
    error:   'Something went wrong. Please try again.',
    empty:   'No data available.',
    save:    'Save',
    cancel:  'Cancel',
    confirm: 'Confirm',
    delete:  'Delete',
    edit:    'Edit',
    close:   'Close',
    back:    'Back',
    next:    'Next',
    submit:  'Submit',
    search:  'Search',
    filter:  'Filter',
    reset:   'Reset',
    yes:     'Yes',
    no:      'No',
  },

  nav: {
    home:      'Home',
    dashboard: 'Dashboard',
    settings:  'Settings',
    profile:   'Profile',
    logout:    'Log Out',
  },

  header: {
    appName:       'Chubb APAC Policy Management',
    switchToDark:  'Switch to dark theme',
    switchToLight: 'Switch to light theme',
  },

  dashboard: {
    title:               'Policy Dashboard',
    policyOverview:      'Policy Overview',
    viewAsChart:         'View as Chart',
    viewAsCards:         'View as Cards',
    policiesByStatus:    'Policies by Status',
    totalPremiumByLob:   'Total Premium by Line of Business',
    expiringTitle:       'Expiring ≤ 30 days',
    mixedCurrency:       'mixed ccy',
    premium:             'Premium',
    policiesExpire:      (n: number) =>
      `${n} ${n === 1 ? 'policy expires' : 'policies expire'} within 30 days`,
    flagForReview:        'Flag for Review',
    clearSelection:       'Clear Selection',
    flagForReviewAria:    'Flag selected policies for review',
    clearSelectionAria:   'Clear selection',
    bulkActionsAria:      'Bulk actions toolbar',
    policiesSelected:     (n: number) =>
      `${n} ${n === 1 ? 'policy' : 'policies'} selected`,
    flagSuccessTitle:     'Flagged for review',
    flagSuccessMessage:   (n: number) =>
      `${n} ${n === 1 ? 'policy has' : 'policies have'} been flagged for review.`,
    flagErrorTitle:       'Action failed',
    flagErrorMessage:     'One or more policies could not be flagged. Please try again.',
    failedToLoad:         'Failed to load policies',
    totalPolicies:        (n: number) => `Total ${n} policies`,
  },

  filterBar: {
    searchPlaceholder:  'Search policy number, name, underwriter…',
    searchAria:         'Free-text search',
    allStatuses:        'All Statuses',
    statusAria:         'Filter by status',
    allLinesOfBusiness: 'All Lines of Business',
    lobAria:            'Filter by line of business',
    allRegions:         'All Regions',
    regionAria:         'Filter by region',
    effectiveFrom:      'Effective from',
    effectiveTo:        'Effective to',
    dateRangeAria:      'Filter by effective date range',
    clearFilters:       'Clear filters',
    clearFiltersAria:   'Clear all filters',
    filtersActive:      'Filters active — results filtered accordingly',
  },

  table: {
    policyNumber:     'Policy Number',
    policyholderName: 'Policyholder Name',
    status:           'Status',
    lineOfBusiness:   'Line of Business',
    dateRange:        'Date Range',
    region:           'Region',
  },

  auth: {
    login:               'Log In',
    loginTitle:          'Welcome back',
    emailLabel:          'Email address',
    emailPlaceholder:    'Enter your email',
    passwordLabel:       'Password',
    passwordPlaceholder: 'Enter your password',
    forgotPassword:      'Forgot password?',
    loginError:          'Invalid email or password.',
    sessionExpired:      'Your session has expired. Please log in again.',
  },

  validation: {
    required:     'This field is required.',
    invalidEmail: 'Please enter a valid email address.',
    minLength:    (n: number) => `Must be at least ${n} characters.`,
    maxLength:    (n: number) => `Must be no more than ${n} characters.`,
  },

  errors: {
    generic:       'An unexpected error occurred.',
    networkError:  'Unable to connect. Please check your internet connection.',
    notFound:      'The requested resource was not found.',
    unauthorized:  'You are not authorised to perform this action.',
    serverError:   'Server error. Please try again later.',
    badRequest:    'Bad request. Please check the submitted data.',
    rootBoundary:  'Something went wrong',
  },
} as const;
