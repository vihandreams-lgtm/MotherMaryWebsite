// src/admin/schemas.js
// The "rules of the design" for every list on the website.
// Each field has a limit, so a very long title can never break a page layout.
// To add a field later, add one line here: the editor form updates by itself.
//
// type: text | textarea | date | datetime | select | toggle | photo
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Kampala' }).format(new Date());

export const collections = {
  news: {
    label: 'News stories', singular: 'story', page: '/news', titleKey: 'title', dateKey: 'date', newestFirst: true,
    intro: 'Stories shown on the News and events page. The newest story appears first.',
    fields: [
      { key: 'title', label: 'Headline', type: 'text', max: 90, required: true, help: 'Short and clear. Up to 90 characters.' },
      { key: 'category', label: 'Category', type: 'text', max: 24, suggestions: ['Sports', 'Arts', 'Academics', 'School life', 'Leadership', 'Community'], help: 'Pick one or type your own.' },
      { key: 'date', label: 'Date of the story', type: 'date', required: true, default: today },
      { key: 'summary', label: 'Short summary', type: 'textarea', rows: 2, max: 180, help: 'One or two sentences shown on the story card.' },
      { key: 'body', label: 'The full story', type: 'textarea', rows: 9, max: 5000, help: 'Leave a blank line between paragraphs.' },
      { key: 'image', label: 'Photo', type: 'photo', altKey: 'imageAlt', aspect: '16/10' },
      { key: 'featured', label: 'Feature this story at the top of the page', type: 'toggle', default: false },
      { key: 'published', label: 'Show on the website', type: 'toggle', default: true },
    ],
  },
  events: {
    label: 'Events', singular: 'event', page: '/news', titleKey: 'title', dateKey: 'start', newestFirst: false,
    intro: 'Dates for parents: meetings, sports day, open days. Past events move away by themselves.',
    fields: [
      { key: 'title', label: 'Event name', type: 'text', max: 80, required: true },
      { key: 'category', label: 'Category', type: 'text', max: 24, suggestions: ['Meeting', 'Sports', 'Open day', 'Performance', 'Celebration', 'Trip'] },
      { key: 'start', label: 'Starts', type: 'datetime', required: true },
      { key: 'end', label: 'Ends', type: 'datetime' },
      { key: 'location', label: 'Place', type: 'text', max: 80, help: 'For example: School hall' },
      { key: 'description', label: 'Short description', type: 'textarea', rows: 3, max: 220 },
      { key: 'published', label: 'Show on the website', type: 'toggle', default: true },
    ],
  },
  notices: {
    label: 'Notices', singular: 'notice', page: '/news', titleKey: 'text', dateKey: 'date', newestFirst: true,
    intro: 'Short messages pinned on the notice board. Mark one urgent to make it red.',
    fields: [
      { key: 'text', label: 'Notice', type: 'textarea', rows: 3, max: 240, required: true, help: 'One or two sentences.' },
      { key: 'date', label: 'Date', type: 'date', required: true, default: today },
      { key: 'urgent', label: 'Urgent (shows in red)', type: 'toggle', default: false },
      { key: 'published', label: 'Show on the website', type: 'toggle', default: true },
    ],
  },
  calendar: {
    label: 'Term calendar', singular: 'date', page: '/news', titleKey: 'label', dateKey: 'date', newestFirst: false,
    intro: 'Key dates of the term: opening, breaks, exams and closing. Keep it to about 8 dates for the best look.',
    fields: [
      { key: 'label', label: 'What happens', type: 'text', max: 70, required: true, help: 'For example: Mid-term break begins' },
      { key: 'date', label: 'Date', type: 'date', required: true, default: today },
      { key: 'type', label: 'Kind of date', type: 'select', required: true, default: 'open', options: [['open', 'Opens or pupils return'], ['close', 'Closes'], ['break', 'Break'], ['exam', 'Exams'], ['holiday', 'Holiday']] },
      { key: 'published', label: 'Show on the website', type: 'toggle', default: true },
    ],
  },
};