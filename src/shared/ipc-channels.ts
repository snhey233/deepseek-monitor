export const IPC = {
  // 请求-响应 (invoke/handle)
  GET_BALANCE: 'balance:get-current',
  GET_BALANCE_HISTORY: 'balance:get-history',
  GET_USAGE_HISTORY: 'usage:get-history',
  GET_DAILY_USAGE: 'usage:get-daily',
  GET_MONTHLY_USAGE: 'usage:get-monthly',
  GET_SETTINGS: 'settings:get-all',
  GET_MASKED_API_KEY: 'settings:get-masked-key',
  SET_API_KEY: 'settings:set-api-key',
  SET_SETTINGS: 'settings:set',
  FORCE_POLL: 'balance:force-poll',
  GET_API_STATUS: 'api:get-status',
  EXPORT_DATA: 'data:export',
  CLEAR_DATA: 'data:clear',

  // 窗口控制
  WINDOW_MINIMIZE: 'window:minimize',
  WINDOW_MAXIMIZE: 'window:maximize',
  WINDOW_CLOSE: 'window:close',

  // 推送事件 (main -> renderer)
  BALANCE_UPDATED: 'event:balance-updated',
  API_ERROR: 'event:api-error',
  API_KEY_MISSING: 'event:api-key-missing',
  LOW_BALANCE_WARNING: 'event:low-balance',
} as const;
