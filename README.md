# Bimbel.in Frontend

Web application for an internal tutoring management system. Owners and tutors use it to manage schedules, attendance, assessments, student learning reports, student invoices, and tutor fee records.

## Features

### Owner

- **Dashboard:** schedules, financial summary, cash flow chart, and a list of tasks that need follow-up
- **Accounts and students:** tutor data, student data, and rates per subject
- **Learning materials:** education levels, subjects, topics, and tutor assignments
- **Class sessions:** schedules, participants, topics, attendance, assessments, and photo documentation
- **Student reports:** AI-written summaries of each student's learning progress, based on scores and tutor notes, editable and downloadable as PDF
- **Invoices and tutor fees:** generated from recorded sessions, with payments recorded manually by the owner

### Tutor

- **Dashboard:** teaching schedule, fee summary, and unfinished tasks
- **Students and learning materials:** assigned students, subjects, and topics
- **Class sessions:** creating schedules and filling in topics, attendance, assessments, and photo documentation
- **Fees:** viewing fee details and payment status

## Technical Highlights

- **Layer boundaries enforced by ESLint:** components and pages cannot call the API directly, and other modules can only be imported through their `index.ts`. Violations are reported as lint errors.
- **API data separated from the UI:** backend responses are mapped in `api.ts`, so backend changes do not spread into components.
- **Automatic session refresh:** when a token expires, the session is refreshed and the request is retried. Requests that fail at the same time share a single refresh process.
- **AI report streaming:** text appears gradually through Server-Sent Events, and the process can be cancelled.
- **Photo documentation:** photos can be taken directly from the browser camera and are compressed before upload.
- **Role-based access:** owner and tutor pages are separated, and users are redirected based on their role.
- **Custom UI components and charts:** built without a UI or chart library, with dark mode and mobile-friendly layouts.

## Tech Stack

| Purpose | Technology |
| --- | --- |
| Language and UI | TypeScript, React |
| Build | Vite |
| Server state | TanStack Query |
| Routing | React Router |
| Report text editor | Tiptap |
| Styling | CSS Modules |
| Icons | Lucide |
| Deployment | Docker, Nginx |

## Architecture

The code is organized by feature. Each module owns its API calls, hooks, and components, with the following flow:

```
pages → components → hooks → api → backend
```

- **pages** and **components** only handle presentation
- **hooks** handle data fetching, data updates, and form validation
- **api** calls the backend and maps its data

```
src/
  app/          router, layouts, navigation, and access control
  modules/      modules by feature
    akun/         login and session
    bahan-ajar/   education levels, subjects, and topics
    dashboard/    owner and tutor summaries
    laporan/      student learning reports
    pertemuan/    schedules, attendance, assessments, and documentation
    siswa/        student data and rates
    tagihan/      student invoices and tutor fees
    users/        accounts and profiles
  shared/       API client, UI components, hooks, and helper functions
```