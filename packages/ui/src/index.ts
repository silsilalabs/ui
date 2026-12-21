import './styles/index.css';

// Foundations
export { AppIcon, type AppIconProps } from './foundations/AppIcon.js';
export { Divider, type DividerProps } from './foundations/Divider.js';
export { Grid, type GridElement, type GridProps } from './foundations/Grid.js';
export {
  Heading,
  type HeadingLevel,
  type HeadingProps,
  type HeadingSize,
} from './foundations/Heading.js';
export { Icon, type IconProps } from './foundations/Icon.js';
export { Inline, type InlineElement, type InlineProps } from './foundations/Inline.js';
export {
  Logo,
  type BuiltinLogoBrand,
  type LogoProps,
  type LogoVariant,
} from './foundations/Logo.js';
export {
  getLoadedLogoAssets,
  loadLogoAssets,
  registerLogoAssets,
  type LogoAssetSet,
} from './lib/logos.js';
export {
  MessagesProvider,
  createMessages,
  useMessages,
  type CreateMessagesOptions,
  type Locale,
  type Messages,
  type MessagesProviderProps,
} from './foundations/MessagesContext.js';
export { Stack, type SpaceScale, type StackElement, type StackProps } from './foundations/Stack.js';
export { Text, type TextElement, type TextProps } from './foundations/Text.js';
export {
  ThemeProvider,
  useTheme,
  type ThemeContextValue,
  type ThemePreference,
  type ThemeProviderProps,
} from './foundations/ThemeProvider.js';
export { VisuallyHidden, type VisuallyHiddenProps } from './foundations/VisuallyHidden.js';

// Formatting
export {
  createFormatter,
  currencyDecimals,
  formatCurrency,
  formatDate,
  formatDateRange,
  formatDateTime,
  formatList,
  formatNumber,
  formatPercent,
  formatRelativeTime,
  formatTime,
  toIntlLocale,
  useFormatter,
  type CurrencyOptions,
  type DateInput,
  type DateOptions,
  type DateRangeOptions,
  type DateStyle,
  type DateTimeOptions,
  type FormatLocaleOptions,
  type Formatter,
  type ListOptions,
  type NumberingSystem,
  type NumberOptions,
  type PercentOptions,
  type RelativeTimeOptions,
  type TimeOptions,
} from './lib/format.js';
// Hooks
export {
  getTabbableElements,
  useDisclosure,
  useFocusTrap,
  useMediaQuery,
  usePrefersDarkScheme,
  usePrefersReducedMotion,
  type Disclosure,
  type UseDisclosureOptions,
  type UseFocusTrapOptions,
  type UseMediaQueryOptions,
} from './hooks/index.js';

// Actions
export { Button, buttonVariants, type ButtonProps } from './components/Button.js';
export { ButtonLink, type ButtonLinkProps } from './components/ButtonLink.js';
export { ButtonGroup, type ButtonGroupProps } from './components/ButtonGroup.js';
export { Fab, type FabProps } from './components/Fab.js';
export { IconButton, type IconButtonProps } from './components/IconButton.js';

// Inputs & Forms
export { Checkbox, type CheckboxProps } from './components/Checkbox.js';
export {
  ColorSwatchPicker,
  type ColorSwatch,
  type ColorSwatchPickerProps,
} from './components/ColorSwatchPicker.js';
export { ColorInput, type ColorInputProps } from './components/ColorInput.js';
export {
  ChoiceCard,
  ChoiceCardGroup,
  type ChoiceCardGroupProps,
  type ChoiceCardMultipleProps,
  type ChoiceCardProps,
  type ChoiceCardSingleProps,
} from './components/ChoiceCard.js';
export { Combobox, type ComboboxProps } from './components/Combobox.js';
export { InlineCombobox, type InlineComboboxProps } from './components/InlineCombobox.js';
export {
  FileDrop,
  FileInput,
  type FileDropProps,
  type FileInputProps,
} from './components/FileDrop.js';
export { Form, FormField, type FormFieldProps, type FormProps } from './components/Form.js';
export { MoneyField, parseToMinorUnits, type MoneyFieldProps } from './components/MoneyField.js';
export { MultiSelect, type MultiSelectProps } from './components/MultiSelect.js';
export { NumberField, type NumberFieldProps } from './components/NumberField.js';
export {
  PasswordField,
  type PasswordFieldProps,
  type PasswordToggleRenderProps,
} from './components/PasswordField.js';
export {
  Radio,
  RadioGroup,
  type RadioGroupProps,
  type RadioProps,
} from './components/RadioGroup.js';
export { SearchField, type SearchFieldProps } from './components/SearchField.js';
export {
  Select,
  flattenSelectItems,
  isSelectOptionGroup,
  type SelectItem,
  type SelectOption,
  type SelectOptionGroup,
  type SelectProps,
} from './components/Select.js';
export {
  RangeSlider,
  Slider,
  type RangeSliderProps,
  type SliderMark,
  type SliderMarks,
  type SliderProps,
} from './components/Slider.js';
export { Switch, type SwitchProps } from './components/Switch.js';
export { TagInput, type TagInputProps } from './components/TagInput.js';
export { TextArea, type TextAreaProps } from './components/TextArea.js';
export { TextField, type TextFieldProps } from './components/TextField.js';

// Display & States
export { Avatar, type AvatarProps } from './components/Avatar.js';
export {
  AvatarGroup,
  type AvatarGroupPerson,
  type AvatarGroupProps,
} from './components/AvatarGroup.js';
export { Image, type ImageProps } from './components/Image.js';
export { ScrollArea, type ScrollAreaProps } from './components/ScrollArea.js';
export { NotificationDot, type NotificationDotProps } from './components/NotificationDot.js';
export {
  ToggleGroup,
  type ToggleGroupItem,
  type ToggleGroupProps,
} from './components/ToggleGroup.js';
export { Badge, type BadgeProps } from './components/Badge.js';
export {
  Card,
  Panel,
  PanelBleed,
  PanelBody,
  PanelFooter,
  PanelHeading,
  PanelInset,
  type CardProps,
  type ContainerElement,
  type PanelHeadingProps,
  type PanelProps,
} from './components/Card.js';
export { Chip, type ChipProps } from './components/Chip.js';
export {
  EmptyState,
  type EmptyStateProps,
  type EmptyStateVariant,
} from './components/EmptyState.js';
export {
  ErrorState,
  type ErrorStateProps,
  type ErrorStateVariant,
} from './components/ErrorState.js';
export {
  ErrorBoundary,
  type ErrorBoundaryFallbackProps,
  type ErrorBoundaryProps,
} from './components/ErrorBoundary.js';
export { Skeleton, type SkeletonProps } from './components/Skeleton.js';
export { Spinner, type SpinnerProps } from './components/Spinner.js';
export { Tag, type TagProps } from './components/Tag.js';

// Overlays & Feedback
export { ActionMenu, type ActionMenuItem, type ActionMenuProps } from './components/ActionMenu.js';
export {
  Alert,
  Banner,
  type AlertProps,
  type AlertTone,
  type BannerProps,
} from './components/Alert.js';
export {
  ConfirmDialog,
  type ConfirmDialogProps,
  type ConfirmPreset,
} from './components/ConfirmDialog.js';
export { Dialog, type DialogProps } from './components/Dialog.js';
export {
  InlineMessage,
  type InlineMessageProps,
  type InlineMessageTone,
} from './components/InlineMessage.js';
export { OfflineBanner, type OfflineBannerProps } from './components/OfflineBanner.js';
export { Popover, type PopoverProps } from './components/Popover.js';
export { Sheet, type SheetProps } from './components/Sheet.js';
export { HoverCard, type HoverCardProps } from './components/HoverCard.js';
export {
  ContextMenu,
  type ContextMenuItem,
  type ContextMenuProps,
} from './components/ContextMenu.js';
export {
  ToastProvider,
  useToast,
  type ToastAction,
  type ToastController,
  type ToastEntry,
  type ToastOptions,
  type ToastProviderProps,
  type ToastTone,
} from './components/Toast.js';
export { Tooltip, type TooltipProps } from './components/Tooltip.js';

// Navigation, Shell & Sign-in
export { AppShell, type AppShellProps } from './components/AppShell.js';
export { BottomNav, type BottomNavItem, type BottomNavProps } from './components/BottomNav.js';
export {
  Breadcrumbs,
  type BreadcrumbItem,
  type BreadcrumbsProps,
} from './components/Breadcrumbs.js';
export { Link, type LinkProps } from './components/Link.js';
export { NavLink, type NavLinkProps } from './components/NavLink.js';
export { CodeBlock, type CodeBlockProps } from './components/CodeBlock.js';
export { CopyButton, type CopyButtonProps } from './components/CopyButton.js';
export { Kbd, type KbdProps } from './components/Kbd.js';
export { CodeInput, type CodeInputProps } from './components/CodeInput.js';
export { Stepper, type StepperProps, type StepperStep } from './components/Stepper.js';
export { Timeline, type TimelineItem, type TimelineProps } from './components/Timeline.js';
export { LoginForm, type LoginFormProps, type LoginSubmission } from './components/LoginForm.js';
export { Pagination, type PaginationProps } from './components/Pagination.js';
export {
  SegmentedControl,
  type SegmentedControlProps,
  type SegmentedOption,
} from './components/SegmentedControl.js';
export {
  Navbar,
  Sidebar,
  type NavItem,
  type SidebarGroup,
  type SidebarProps,
} from './components/Sidebar.js';
export { Tabs, type TabItem, type TabsProps } from './components/Tabs.js';
export { TopBar, type TopBarProps } from './components/TopBar.js';

// Data, Filters & Pickers
export { Accordion, type AccordionItem, type AccordionProps } from './components/Accordion.js';
export {
  ActivityFeed,
  type ActivityFeedItem,
  type ActivityFeedProps,
} from './components/ActivityFeed.js';
export { Amount, formatAmount, type AmountProps, type AmountTone } from './components/Amount.js';
export {
  DatePicker,
  DateRangePicker,
  type DatePickerProps,
  type DateRangePickerProps,
  type DateRangeValue,
} from './components/DatePicker.js';
export {
  ActiveFilters,
  FilterBar,
  FilterChip,
  SortMenu,
  type ActiveFilterItem,
  type ActiveFiltersProps,
  type FilterBarProps,
  type FilterChipProps,
  type SortMenuProps,
  type SortOption,
} from './components/FilterBar.js';
export {
  List,
  ListItem,
  type ListItemProps,
  type ListProps,
  type ListSwipeAction,
} from './components/List.js';
export {
  PeriodPicker,
  type PeriodGranularity,
  type PeriodPickerProps,
  type PeriodValue,
} from './components/PeriodPicker.js';
export {
  ProgressBar,
  ProgressRing,
  type ProgressBarProps,
  type ProgressRingProps,
  type ProgressTone,
} from './components/Progress.js';
export { Stat, type StatProps } from './components/Stat.js';
export {
  BarChart,
  CHART_SERIES_LIMIT,
  DonutChart,
  LineChart,
  Sparkline,
  chartColor,
  niceTicks,
  type BarChartProps,
  type ChartDatum,
  type ChartReferenceLine,
  type ChartSeries,
  type DonutChartProps,
  type LineChartProps,
  type SparklineProps,
} from './components/Chart.js';
export {
  Table,
  type SortDirection,
  type TableColumn,
  type TableGroup,
  type TableProps,
  type TableSortState,
} from './components/Table.js';

// Marketing
export {
  FeatureGrid,
  type FeatureGridItem,
  type FeatureGridProps,
} from './components/FeatureGrid.js';
export {
  Footer,
  type FooterLink,
  type FooterLinkGroup,
  type FooterProps,
} from './components/Footer.js';
export { Hero, type HeroProps } from './components/Hero.js';
export {
  Section,
  type MarketingAlign,
  type MarketingTone,
  type SectionProps,
  type SectionTitleSize,
} from './components/Section.js';

// Helpers
export {
  rules,
  validateFields,
  validateValue,
  type ValidationIssue,
  type ValidationRule,
  type ValidationSchema,
} from './lib/validation.js';
export {
  cx,
  variants,
  type ClassValue,
  type VariantProps,
  type VariantsConfig,
} from './lib/variants.js';
export { VirtualList, type VirtualListProps } from './components/VirtualList.js';
export {
  ReorderableList,
  moveKeys,
  type ReorderableListProps,
} from './components/ReorderableList.js';
export { PullToRefresh, type PullToRefreshProps } from './components/PullToRefresh.js';
export { Drawer, type DrawerProps } from './components/Drawer.js';
export {
  Rating,
  RatingDisplay,
  type RatingDisplayProps,
  type RatingProps,
} from './components/Rating.js';
export {
  PhoneField,
  type PhoneFieldProps,
  type PhoneValueDetails,
} from './components/PhoneField.js';
export {
  CommandPalette,
  type CommandItem,
  type CommandPaletteProps,
} from './components/CommandPalette.js';
export {
  Rating,
  RatingDisplay,
  type RatingDisplayProps,
  type RatingProps,
} from './components/Rating.js';
export {
  PhoneField,
  type PhoneFieldProps,
  type PhoneValueDetails,
} from './components/PhoneField.js';
export {
  CommandPalette,
  type CommandItem,
  type CommandPaletteProps,
} from './components/CommandPalette.js';
export {
  Calendar,
  RangeCalendar,
  type CalendarProps,
  type RangeCalendarProps,
} from './components/Calendar.js';
export { TimePicker, type TimePickerProps } from './components/TimePicker.js';
export { DateTimeField, type DateTimeFieldProps } from './components/DateTimeField.js';
export {
  brandContrast,
  brandCss,
  contrastRatio,
  defineBrand,
  type BrandContrastResult,
  type BrandRoles,
  type CustomBrand,
} from './foundations/customBrand.js';
