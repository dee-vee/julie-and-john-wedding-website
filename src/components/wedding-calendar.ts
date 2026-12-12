export const googleCalendar = new URL('https://calendar.google.com/calendar/render');
googleCalendar.search = new URLSearchParams({
  action: 'TEMPLATE',
  text: 'Julie & John’s Wedding',
  dates: '20271127/20271128',
  location: 'Changsha, China',
  details: 'Save the date. Formal invitation to follow.',
}).toString();
