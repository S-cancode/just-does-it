export type ViewMode = 'calendar' | 'list';
export type ListFilter = 'all' | 'pending' | 'done';

export interface AppSettings {
  viewMode: ViewMode;
  listFilter: ListFilter;
}

export const DEFAULT_SETTINGS: AppSettings = {
  viewMode: 'calendar',
  listFilter: 'pending',
};
