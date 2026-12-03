// Manual articles: "Oversight & reports" + "Administration" groups.
// Written for supervisors and office staff, but kept plain-language.

import type { ManualArticle } from '../types'
import { CSV_EXPORT_LIMIT_GUIDANCE } from './_shared'

export const OVERSIGHT_ADMIN_ARTICLES: ManualArticle[] = [
  {
    slug: 'builder-response-deletion',
    title: 'Delete Builder responses',
    group: 'Administration',
    iconKey: 'clipboard-check',
    summary: 'Delete an unlocked Builder entry or remove several from an app list.',
    keywords: ['delete response', 'archive response', 'remove entry', 'bulk delete'],
    requiredPermission: 'forms.template.read',
    body: `You can delete an unlocked Builder response when your role allows it.

## Delete one response

1. Open the response and open **Actions**.
2. Choose **Delete response**, then confirm. The response is archived and you return to its app records.

## Delete several responses

1. Open the app's records list. Select the unlocked responses you may delete, or use **Select all visible rows** in the header to select every eligible row on the page. A lock beside a row means it must be unlocked before deletion.
2. Choose **Delete** in the bar at the bottom of the screen, then confirm. The selected responses are archived together.

Administrators with **Delete responses** can delete any unlocked response. A person with **Delete own unlocked responses** can delete only their own. Locked responses must be unlocked first. Deleting a response attached to a hazard assessment also releases that app slot, so the assessment can start it again.`,
  },
  {
    slug: 'people',
    title: 'People directory',
    group: 'Oversight & reports',
    iconKey: 'users',
    summary: 'Find anyone in your company, manage departments, and view the org chart.',
    keywords: [
      'people',
      'directory',
      'employees',
      'workers',
      'departments',
      'org chart',
      'reporting structure',
      'crew',
      'job title',
      'primary title',
      'held titles',
      'hire date',
      'id badge',
      'badge',
      'transcript qr',
      'custom fields',
    ],
    body: `The People directory lists everyone in your company — workers, contractors, and supervisors.

## Manage this module

If **Manage** is available to your role:

1. Select **Manage** to open the first setting you can use.
2. Choose a page from the grouped list on the left. The page opens beside the list. On a phone, use **Management page** above the content.
3. Choose **Back to People** to return to everyday work.

## Employees and contractors

**People** includes both employees and contractors. Use **Worker type** to filter the directory. The worker type appears beside the person’s status. Both types can have safety records, equipment, PPE, and training. The inbound connector’s **Employment type** mapping keeps this classification current. People without a known source classification show **Unclassified**.

## What this is for

People power almost everything else in the app. Training records, compliance, PPE, and incidents all point back to a person here. Keeping this list correct keeps the rest of the app correct.

## Where to find it

Open [People](/people) from the sidebar.

## Find a person

1. Open [People](/people).
2. Type a name, employee number, email, or job title in the **Search by name, employee #, or job title** box. Full names and formal names match too, even when a field is not displayed. The top-bar search and People CSV export use the same search fields.
3. Use the **Status** filter to switch between **Active**, **Inactive**, **Terminated**, or **All**. The list shows active people by default.
4. Click a person to open their page. Tabs like **Overview**, **Compliance**, **Transcript**, and **PPE** show their directory and safety details.

Other employees cannot see your **Documents & files**, **Incidents**, **Employment**, **Notes**, emergency contacts, date of birth, custom fields, or **Activity** on your profile. Private document and incident totals are also hidden. You and People managers can see those sections on your own profile. Private file links require that same access.

## Add a person

1. Open [People](/people).
2. Click **Add person**.
3. Fill in their name, employee number, **Primary job title**, department, **Location**, and hire date.
4. Click **Create person**. Active people who have not been deleted show up in pickers across the app. Inactive and terminated people remain in historical records but cannot be chosen for new assignments.

## Delete a manually managed person (managers)

1. Open the person's page.
2. Click **Delete person** in the header.
3. Read the confirmation, then click **Delete person** again.

The person leaves the directory and future selections. Existing safety records and their original person details are kept. Their login account and workspace access stay unchanged; manage access separately in **Users**. A deleted person's employee number can be used for the correct replacement record.

**Delete person** is disabled for people linked to an external sync, even if its schedule is paused. Remove them in the source system. Manually entered people can be deleted whether or not the workspace also syncs other people.

## Job titles

**Primary job title** is the one shown in the directory, org chart, reports, and people pickers. **Held titles** can include extra duties, such as a carpenter who also acts as a relief foreman.

1. Open the person's **Overview** tab.
2. Under **Employment**, choose their **Primary job title**.
3. Under **Groups & titles**, use **Held titles** to add or remove any other titles they hold.

Changing the primary title also adds it to **Held titles**. Removing the current primary automatically promotes one of the remaining held titles. For a synced person, job titles are read-only here; update them in the source system.

To manage the title catalogue, open [Job titles](/people/titles) under **Manage people**. Use the **Status** filter to find active or archived titles.

- **Archive** keeps the title and its history but removes it from new selections. BeaconHS blocks archiving while the title still has current or historical person assignments, active tasks, or active compliance obligations. Remove or archive those dependencies first.
- Open an archived title and click **Restore** to make it available again.
- Open **Tasks** on a title to search, reorder, archive, or restore its job-description tasks. After anyone acknowledges a task, its wording is locked. Archive it and add a replacement instead of changing text that was already signed.

## Departments

Each person belongs to one department. Equipment can also be assigned to a department on its **Overview** tab. Departments are used for grouping, compliance audiences, the training matrix, and reports.

1. Open [Departments](/people/departments).
2. Click **Add department** to create one, or search the list to edit one.
3. Reassign any people, equipment, or incidents and remove compliance audiences that use the department before deleting it. Archived records can also keep a department in use.

## Location

A person can also have one **Location** — the customer, site, or project they work at, or the company they come from for outside training. It is optional.

1. Open the person's page.
2. Pick their **Location**. It saves on its own.
3. To see everyone at a location, open the location and click its **People** tab.

On the [People](/people) list, use the **All locations** filter to show the people at one location, and the **Location** column to sort by it. Training records and skills reports include the person's location too. A compliance requirement aimed at a location applies to the people whose location it is.

## Add company-specific fields (managers)

1. Open [People custom fields](/people/custom-fields) from **Manage people** → **Custom fields**.
2. Use **Search custom fields…** or **Status** to find a field. Select **New field** to add one.
3. Enter the label and field type, then select **Create field**. The field appears on each person's page and saves inline.

The field type is fixed after creation. Removing a choice option or tightening a number range can clear saved values that no longer fit; BeaconHS warns you before it saves. **Delete field** permanently removes the field and every value captured under it. If a saved report or Insights Card uses the field, BeaconHS blocks **Hidden** and **Delete field** until you remove that reference.

## Org chart

The org chart shows who reports to whom. It is built from the manager set on each person.

1. Open [Org chart](/people/org-chart).
2. Click a person to focus on their part of the tree.
3. To change the chart, edit the person and change who they report to.

## ID badges

Every person can have a printed ID badge — a wallet-size card with their photo, name, and a QR code. Scanning the QR opens a public page with their live training record: what is valid, what is expiring, and what has expired. The page always shows current information while the workspace is active, so a printed badge never goes stale. If the workspace is suspended or archived, the live badge page stops showing company data. Individual certificate QR codes still verify the credential's lasting record.

To print a badge:

1. Open the person's page.
2. Flip the **ID badge preview** to check both saved sides.
3. Open **Actions**, then choose **ID badge** to open a print-ready PDF with the front and back of the card.
4. If the design uses a direct-print provider, choose its **Print with…** command under **Actions** to send the finished 300-DPI faces to the tenant-configured card printer. BeaconHS supports cardPresso, Zebra, Evolis, and HID FARGO and audits every accepted job.

When you have permission to remove a person, **Delete person** is the last item under **Actions**. Its confirmation still applies.

To change how badges look:

1. Open [ID badge design](/people/badges/design) from **Manage people**.
2. Move, restyle, or add elements on the front and back. Click **Save badge design**.
3. New prints use the new design right away.

${CSV_EXPORT_LIMIT_GUIDANCE}

## Working without signal

On a person's page, every field — including groups, job titles, and company-specific fields — saves to this device first and sends when signal comes back. The badge at the top shows **Saved on device**, **Offline · saved on device**, or **Synced**. Adding files and deleting a person need signal. Without signal, BeaconHS says **You need signal for this step. Your answers are saved on this device.**

## Tips

- Some companies sync people from another system. Synced fields show as read-only and cannot be edited here. If a locked field is wrong, fix it in the source system and it will update on the next sync.
- Overdue training and other requirements for one person live on their **Compliance** tab. For the whole company, see [Managing compliance](/help/compliance-management).

Managers can set **Default journal type** in an employee’s profile to **Worker** or **Supervisor**. Leaving the field unset uses **Worker (default)**. This preference remains editable on synced profiles and does not change the employee’s permissions.`,
  },
  {
    slug: 'locations',
    title: 'Locations',
    group: 'Oversight & reports',
    iconKey: 'pin',
    summary: 'Set up your customers, projects, and sites so records land in the right place.',
    keywords: [
      'locations',
      'sites',
      'projects',
      'jobsite',
      'org units',
      'customers',
      'site contacts',
      'areas',
      'custom fields',
    ],
    body: `Locations describe where your work happens: customers at the top, then projects, then sites.

## Manage this module

If **Manage** is available to your role:

1. Select **Manage** to open the first setting you can use.
2. Choose a page from the grouped list on the left. The page opens beside the list. On a phone, use **Management page** above the content.
3. Choose **Back to Locations** to return to everyday work.

## What this is for

Almost every record in the app — incidents, inspections, forms — asks for a Location. Picking the right customer, project, site, or area makes reports, dashboards, and compliance views line up. If your locations are set up well, everything else sorts itself.

## Where to find it

Open [Locations](/locations) from the sidebar.

## Add a location

1. Open [Locations](/locations).
2. Click **Add location**.
3. Enter the location name, an optional code, and the mailing address.
4. Click **Create location**.

Locations sit at the top of the tree. You add projects and sites underneath from the location's detail page.

## Add projects and sites under a location

1. Open the location from the list.
2. On the **Projects** tab, click **Add project**.
3. Open a project and add sites under it the same way.
4. Use the **Contacts** tab to add on-site contacts, like a client rep or a site manager who does not work for you.

## Add company-specific fields (managers)

1. Open [Location custom fields](/locations/custom-fields) from **Manage locations** → **Custom fields**.
2. Use **Search custom fields…** or **Status** to find a field. Select **New field** to add one.
3. Enter the label and field type, then select **Create field**. The field appears on each location page and saves inline.

The field type is fixed after creation. Removing a choice option or tightening a number range can clear saved values that no longer fit; BeaconHS warns you before it saves. **Delete field** permanently removes the field and every value captured under it. If a saved report or Insights Card uses the field, BeaconHS blocks **Hidden** and **Delete field** until you remove that reference.

## What picking a Location on a record means

When someone fills out a form or reports an incident, they pick a Location. That choice controls:

- Which location's tabs the record shows up on (each location page has **People**, **Incidents** and **Equipment** tabs). The **People** tab lists everyone whose **Location** is this location or one of its projects or sites. It shows active people first; use **Status** to see others.
- How reports and dashboards group results by location or project.
- Who gets notified, when notifications are set up by location.

Tell your crews which Location to pick for each job. A record filed against the wrong Location is easy to miss later.

## See the whole tree at once

The list page shows locations with their projects and sites. For one flat, searchable list of every level — customer, project, site, and area — open [Org units](/locations/units) and use the **Level** filter.

${CSV_EXPORT_LIMIT_GUIDANCE}

## Working without signal

On a location's page, the name, code, address, map position, geofence, and company-specific fields save to this device first and send when signal comes back. The badge at the top shows **Saved on device**, **Offline · saved on device**, or **Synced**. An archived location is read-only until you restore it. Contacts, projects, and archiving need signal.

## Tips

- Use the **Status** filter to show **Archived** locations. Archive a finished job from its location page instead of deleting it, so old records keep their history.`,
  },
  {
    slug: 'reports',
    title: 'Reports',
    group: 'Oversight & reports',
    iconKey: 'file',
    summary: 'Preview print-ready reports, export them, and schedule email delivery.',
    keywords: [
      'reports',
      'export',
      'pdf',
      'csv',
      'excel',
      'schedule',
      'email report',
      'subscribe',
      'print preview',
      'page setup',
    ],
    body: `Reports turn your records into print-ready documents you can preview, export, and email on a schedule.

## What this is for

Use Reports when you need a document: a weekly incident summary for a meeting, a training list for an audit, or a monthly PDF sent to a manager. For live on-screen charts, use [Insights dashboards](/help/insights) instead.

## Where to find it

Open [Reports](/reports) from the sidebar. It has the **Reports** and **Schedules** tabs. People who can view AI briefs also see a **Briefs** tab — see [AI briefs](/help/ai-briefs).

## Run a report

1. Use **Search reports…** or **Category** to narrow the list.
2. Click the report name or **Open**.
3. The report opens with **Run filters and grouping** in the left third and the paper preview in the right two-thirds. On a phone, the controls appear before the preview.
4. Add one or more filters. The field, operator, and value stay on one row, including on a phone. Every filter uses a field from that report's data source. Fields that draw from a list — people, courses, sites, statuses — show a searchable picker; free-form fields let you type values.
5. Under **Group results by**, choose the field that should create the printed sections. For training reports, choose **Person** or **Course**.
6. Under **Sort rows by** and **Sort direction**, choose the field and **Ascending** or **Descending** order for rows. When a report is grouped, BeaconHS keeps each group's rows together first and sorts rows inside each group by your chosen field. **Training — Missing** groups by **Person** and sorts courses alphabetically inside each person by default.
7. Click **Apply and run**. The paper preview and summary now use those exact filters, grouping, and sort order. The on-screen preview shows up to 5,000 rows and displays a notice if more rows match; CSV and Excel exports include every matching row.
8. Click **Reset to saved report** to return to the report's saved filters, grouping, and sorting.

Training reports expose employee, course, course type, delivery type, department, employment status, and person-group fields — including those joined from the employee record. This lets the certificate, expired, and missing reports be filtered and grouped without a separate training-only reporting screen. **Training — Missing** defaults to active employees. It includes missing, expired, or expiring courses assigned through active compliance requirements, plus every upcoming class booking even when the course was never previously held or required. **Booked** takes priority over missing, expired, expiring, or current coverage until the class is completed or cancelled. You can change the employment-status filter in the report definition or when you run it.

Coverage is colour-coded: **expired** and **missing** read red, **expiring** amber, **valid** green. The colour is on the text with a heavier weight, not a background, so it still prints on a black-and-white printer and still reads if you cannot separate red from green.

In **Training — Missing**, the **Coverage** column shows **booked** in blue when an employee with missing or expired training has a seat on an upcoming class for that course. **Booked for** shows the class date. A cancelled, completed, or past class does not count as booked. Filter on **Booked** to find employees with or without an upcoming class. A booking does not make a certificate valid or satisfy a training requirement; the employee must complete the course.

The seeded catalogue replaces the former Beacon reports for training certificates, missing and expired training, missing and expired skills, corrective actions, PPE, compliance by entity, compliance by person, Hazard ID signatures, equipment fleet, equipment inspections, and equipment oil changes. Employee-by-qualification matrices are the live **Training — Certificate Matrix** and **Training — Skills Matrix** cards in Insights. They are not duplicated in Reports. Company-specific qualification rosters use tenant additional fields and saved report content; they are not global default reports. Equipment charges and ROI are intentionally excluded.

**Equipment — Upcoming & overdue inspections** shows in-service units with annual or other scheduled inspections overdue or due within 30 days. When a unit has several schedules, the dates shown belong to the earliest one due. Checkouts and pre-use checks do not advance scheduled inspection dates.

If your welding roster has a **Standard** filter, select the standard you need, then choose **Apply and run**. The preview and exports use the same selection.

## Export a report

Compliance reports can filter by **Requirement**, **Employee**, **Department**, and **Person group**. A person-group filter follows current group membership. Keep these audience filters on a schedule when it should cover only part of a larger requirement.

1. Open the report.
2. Set the filters and grouping, then click **Apply and run**.
3. Click **CSV**, **Excel**, or **PDF**. On **Training — Wallet cards**, **PDF** prints the designed CR80 card fronts (one card per page, printer size). The on-screen preview stays the filter table so you can pick who prints.
4. The export uses the same filters, grouping, and row sort order shown in the preview. CSV and Excel are the table rows. Other reports' **PDF** uses the paper preview layout. Each report PDF page has a small footer with its page number and the date and time printed, in your account time zone. Scheduled report PDFs use the schedule owner's time zone.

## Schedule a report by email

Schedules send a report as a PDF email on a repeating schedule, so nobody has to remember to run it.

1. Open the **Schedules** tab and click **New schedule**. A form opens on the side of the list.
2. Pick the report and give the schedule a name.
3. Set the **Cadence** (**Daily**, **Weekly**, or **Monthly**), **Repeat every**, the day, and the time. Monthly schedules can use a calendar date or a weekday pattern such as the first Monday.
4. Add an optional **Starts on** or **Ends on** date when the delivery must run only for a fixed period.
5. Under **Report filters**, add the same field rules used when running the report.
6. Under **Recipients**, add team members, or type outside email addresses under **Additional email addresses**.
7. Under **Email**, enter an optional subject or message. Leave them blank to use the standard report email.
8. Click **Create schedule**. The form closes and the new schedule appears in the list.

The schedule runs with the current access of the member and active role that created or last edited it. If that membership is suspended, the role is removed, or access to a Builder app is revoked, the run fails without exposing that app's records. Edit and save the schedule to claim it under your current role.

The **Schedules** tab shows every schedule with its next run and last run. Use **Search schedules and reports…** to find one by schedule or report name, and use the **Status** filter to show active or paused schedules. Use the pause button to stop one without deleting it, or the trash button to delete it — deleting also deletes its run history.

Open a schedule to see **Run history**. Search by trigger or failure message, or use **Status** to show queued, running, succeeded, or failed runs. Use **Next** and **Previous** to move through older deliveries.

When a PDF is ready, click its filename under **Output** to download it. You can still open the PDF if an email failed to send.

Open a run to see **Delivery** — every recipient with **Sent**, **Sending**, **Queued**, or **Failed**, and the reason when an email failed. Use **Search recipients** to find one person.

## Edit or build a report

Seeded and team-created reports use the same editable report definition. There is no separate built-in execution path.

1. Open any report and click **Edit report**, or click **New report**.
2. Choose the **Data source**. Reports and Insights use the same source catalogue, so every source available in the Insights Card editor is also available here.
3. On **Data**, select and order the **Columns**. Beside **Label override**, use **Width (px)** to enter a whole number from 40 to 1200. Clear it for **Auto**. Larger widths give a column more space; widths scale together to fit the preview and PDF page. Columns left on Auto use a standard share when another column has a width. Widths stay with the column when you reorder it and are removed when you remove the column. Relationship fields show names, references, courses, employees, and locations instead of database IDs. Internal API, credential, tenant, and storage tables are not report sources.
4. Set the saved filters, grouping, and sorting.
5. Under **Page setup**, choose **Letter**, **A4**, or **Legal**, **Portrait** or **Landscape**, the page margin, row density, and whether to show summary cards.
6. Check the live paper preview.
7. Click **Save** to keep your changes. A blank name is saved as **Untitled report** and still previews. Click **Save as** to copy the report into a new draft. Click **PDF** beside **Run** and **Save** to save the current report and download the matching paper preview. Filter pickers stay on the page instead of running off the edge. Relationship fields can be filtered by the related record (for example, a PPE holder's employment status) as well as the display name.
8. Use the small **Back to reports** link at the top left to return to the report list without reloading the app. The same link appears when you run a report.
9. To permanently remove a report, click **Delete** in the editor or on its row in the report list, then confirm. Deleting a report also permanently removes its email schedules and delivery history.

Every published Builder app you can currently open appears as its own named data source under **Apps**. The source is automatically limited to that app's responses. Draft, archived, and role-restricted apps are not exposed. Timed check-ins appear as **Monitored sessions**; they are a general Builder app capability, not a separate native module.

The report list, full viewer, exports, and schedules all run this same saved definition. Seed provenance only lets BeaconHS restore a missing default during setup; it does not make the report read-only.

Compliance reports, including scheduled PDFs, show people by name and other subjects by their record label. If a linked record is unavailable, the report says so instead of printing an internal ID.`,
  },
  {
    slug: 'ai-briefs',
    title: 'AI briefs',
    group: 'Oversight & reports',
    iconKey: 'file',
    summary:
      'Get an AI-written summary of journals, incidents, and inspections by email, every day or week.',
    requiredAnyPermission: ['briefs.read', 'briefs.manage'],
    keywords: [
      'ai briefs',
      'brief',
      'daily journal summary',
      'company journal summary',
      'ai summary',
      'ai report',
      'journal analysis',
      'morning email',
      'weekly safety pulse',
    ],
    body: `An AI brief is a short written summary of what happened — for example, yesterday's journals across the company. BeaconHS reads the records, the AI writes the summary, and the brief is emailed on a schedule.

## What this is for

Use a brief when leaders need the story, not a table: what went well, what is at risk, and what needs follow-up. Every point in a brief links to the journal, incident, or inspection it came from, so you can check it.

Counts in a brief (entries, authors, drafts, failed items) are worked out exactly by BeaconHS. The AI only writes the words around them.

## Where to find it

Open [Reports](/reports) and click the **Briefs** tab. You only see this tab if you can view AI briefs.

## Read a brief

1. Open **Briefs** and click a brief.
2. Click the **Runs** tab, then click a date.
3. Read the headline, the sections, and **Follow-ups**. Each small tag such as **J12** is a source. Click it to open that record.
4. Click **PDF** to download it, or **Ask the assistant** to ask questions about it.

The **Delivery** list shows who it was emailed to and whether each email was sent.

## Create a brief

You need permission to manage AI briefs.

1. Open **Briefs** and click **New brief**.
2. Pick a template — **Daily company journal brief** matches the old morning summary — or click **Start blank**.
3. On the **Design** tab, choose the **Sources**, edit the sections, and write **Instructions for the writer** (who reads it and what they care about).
4. Pick dates under the preview and click **Generate preview**. Nothing is emailed. Changes save as you type.

Journal briefs include draft entries, so late writers still show up.

## Send a brief on a schedule

1. Open the brief and click the **Schedules** tab.
2. Click **New schedule**.
3. Set **Repeats** and the time. Tick **Weekdays only (Monday to Friday)** for a working-day brief.
4. Under **Each brief covers**, pick the period. **The previous business day** means Monday's brief covers Friday, Saturday, and Sunday.
5. Add recipients: members, People groups, or **Other email addresses**.
6. Tick **One brief per department** if each person should get a brief about their own department only.
7. Click **Save schedule**.

The brief reads data as the person who saved the schedule, with their permissions at the time it runs. Use the play button on a schedule to write and send it now.

## Briefs on dashboards

Add a brief to an [Insights dashboard](/help/insights) under **Add content → AI briefs**. On your home dashboard, select **Add widget** and choose **AI briefs** to see the latest headline of each brief.

## When AI is not available

If AI is turned off, not set up, or over its monthly budget, scheduled briefs still go out with the counts and a note explaining why there is no written summary. See [Admin → AI](/help/admin).`,
  },
  {
    slug: 'insights',
    title: 'Insights dashboards',
    group: 'Oversight & reports',
    iconKey: 'gauge',
    summary: 'Build live dashboards with cards and charts, and ask AI to build charts for you.',
    keywords: [
      'insights',
      'dashboards',
      'charts',
      'cards',
      'analytics',
      'kpi',
      'metrics',
      'ask ai',
      'graphs',
    ],
    body: `Insights is where you watch your numbers live: dashboards made of cards and charts that update as records come in.

## What this is for

Insights answers "how are we doing right now?" — incidents by month, open actions by site, training completion by department. It is the screen you keep open. You can also save any individual card as a current PDF snapshot.

One rule to remember: **Reports are scheduled documents, Insights are live dashboards.** Use [Reports](/help/reports) for a designed report or scheduled email. Use a card's PDF export when you need a quick snapshot of its current data.

## Where to find it

Open [Insights](/insights) from the sidebar. Your dashboards appear as tabs across the top.

## View a dashboard

1. Open [Insights](/insights).
2. Click a dashboard tab. Cards and charts load with current data.
3. If the dashboard has filters, use the filter bar above the grid to narrow by things like site or date.

## Build a card by asking a question

A card is one saved chart or table. The fastest way to build one is to describe it.

1. Open the [Library](/insights/library) and click **New card**.
2. Enter the **Card name**. Add the optional **Description** when people need more context in the Insights library.
3. In the **Ask AI** box, type what you want in plain words — for example, incidents by month this year.
4. Click **Ask AI**. It sets up the data and chart for you.
5. Adjust anything in the side panel (data, filters, grouping, chart type), then click **Save card**. List fields — status, course, department, group, person — use a picker, not free-typed IDs. Use **is any of** to pick several values.

You can also build a card by hand using the same side panel, without asking AI. The data-source list only includes Builder apps you can currently open. If an app is a draft, archived, or restricted to another active role, its records cannot be used by your cards.

For a custom grouping or measure, open **ƒ Fields & functions**. If the data source has many columns, type a field or related-table name in **Search fields or related tables…**. The search covers the complete available schema; no field is dropped after the first page of columns.

## Open the training matrices

**Training — Certificate Matrix** shows employees by course. **Training — Skills Matrix** shows employees by skill type. Both are live cards in the Library.

1. Open the [Library](/insights/library) and open either matrix.
2. Read the expiry date in each cell. Green means **Valid**, orange means **Expiring**, and red means **Expired**. **No expiry** means a valid ticket has no expiry date. A blank cell means there is no completed ticket.
3. Click **Filters** to select **People**, **Departments / divisions**, **Groups**, **Courses** or **Skills**, and **Status**. You can choose several values in each filter. Click **Apply** or **Reset**. These filters only affect the current view and do not change the saved card.
4. Use **Search people…** and the page controls to find employees. Hover over a column heading to read its full name. Use **Column width** to resize all ticket columns together.
5. Click **Download CSV** or **PDF** to export all matching employees with the same filters and expiry dates. **PDF** prints a landscape pivot matrix matching the on-screen grid, with **Valid**, **Expiring**, and **Expired** cell colours, the status legend, and clean multi-column pages when many courses or skills are included. Exports include every matching page.
6. To put a matrix on a dashboard, click **Customise**, then **Add content** and choose the matrix card.

Only active employees appear. Renewed skill tickets replace older tickets in the matrix. Missing tickets are blank; **Missing** in the status filter selects people with a missing requirement. Imported divisions use the **Departments / divisions** filter because BeaconHS maintains them as departments. To print wallet cards, use **Reports → Training — Wallet cards** and apply the matching people and course filters.

## Save a card as PDF

You need data-export permission to download card data.

1. Open the [Library](/insights/library).
2. Click the PDF icon on a card, or open the card and click **PDF**.
3. BeaconHS downloads a branded snapshot using the card's current data. Pivot and heatmap cards print as landscape matrix grids with their cell formatting and legend, continuing across clean column bands when wide.

Use **Download CSV** on the open card when you need the same live data in a spreadsheet. Exporting an AI card runs its saved analysis and puts the summary and key points in the PDF.

## Build or change a dashboard

1. On a dashboard, click **Customise**.
2. Click **Add content** to open the card library, then place cards on the grid.
3. Drag and resize cards until the layout works.
4. Click **Save**, then **Done**.

## Add an AI brief to a dashboard

People who can view AI briefs can show the latest one on a dashboard. See [AI briefs](/help/ai-briefs).

1. On a dashboard, click **Customise**, then **Add content**.
2. Under **AI briefs**, choose the brief. The card shows its latest headline, summary, and cited sources.
3. Click **Save**, then **Done**.

The card only reads the saved brief. It never calls the AI model, so opening a dashboard costs nothing.

## Share dashboards

Click **Publish** while customising to share a dashboard with your team. Others find shared dashboards in the [Library](/insights/library) under the **Dashboards** tab and can pin one to add it as a tab of their own.`,
  },
  {
    slug: 'compliance-management',
    title: 'Managing compliance',
    group: 'Oversight & reports',
    iconKey: 'check',
    summary: 'Set up obligations, see who is overdue, and keep the whole company compliant.',
    keywords: [
      'compliance',
      'obligations',
      'overdue',
      'due',
      'expiring',
      'training requirements',
      'acknowledgement',
      'certifications',
      'assign',
      'audience',
    ],
    requiredPermission: 'compliance.read',
    body: `The Compliance hub is the org-wide view of every requirement: who must do what, by when, and who is behind.

## What this is for

An obligation is a rule like "everyone in the Field department completes fall protection training" or "all supervisors acknowledge the new safety policy." The hub tracks each rule against each person and shows you the gaps.

## Where to find it

Open [Compliance](/compliance) from the sidebar. The tabs are **Overview**, **Obligations**, **By person**, **Aging**, **Due & expiring**, and **Mine**. **Due & expiring** lists upcoming and overdue configured obligations, including expiry warnings and booked remediation. It uses the same active requirements and worker types as **Overview**. Search by requirement or person, filter by kind or status, and use the pages below the list. Weekly targets show progress, such as **2 / 5**. Equipment schedules, oil changes, warranties, work orders and maintenance reminders belong in **Equipment → Maintenance** and do not count toward this compliance overview. Review all current skill-ticket expiries using the dashboard skills widget or Training reports.

The **Overview** tab shows the big picture: total obligations, subjects tracked, overdue and expiring counts, and overall compliance. Search the obligation list and use the **Kind** chips to show only training, documents, inspections, or another kind. The four score cards stay company-wide.

## Create an obligation

1. Open the **Obligations** tab and click **New obligation**. The creation flyout opens without leaving the list.
2. Pick the **Kind**. Common kinds include **Training / assessment**, **Document acknowledgement**, **App (scheduled)** for a form people must fill on a cadence, **Certification requirement**, **Skill requirement**, and **Inspection**.
3. Fill in the title and what to require for that kind — for example, which course or which document.
4. Pick the audience: specific people, a role, a department, a **Group**, a **Crew**, a site, or everyone.
5. For a recurring item, choose the **Cadence** and, if needed, **Repeat every** — for example every 3 years. Inspections, journals and hazard assessments have **Quantity per period** and **Compliant threshold (%)**. They use calendar periods and **Due by** sets the deadline. Other scheduled kinds keep **Cron override (optional)**; scheduled apps also offer **Due offset (minutes after fire)**. Use **Active months** for seasonal requirements such as November through March; months can wrap across New Year.
6. For a **Certification requirement**, pick a course. For a **Skill requirement**, pick a skill type. Set **Remind before (days)** for the expiry warning.
7. Click **Create obligation**.

Certificate and skill requirements stay active after completion. The engine uses the strongest valid replacement ticket, warns as it nears expiry, and marks the requirement **Overdue** after expiry. Failed, incomplete, and deleted skill tickets do not satisfy a requirement. A renewal restores compliance.

For a **Document acknowledgement**, choose **One-time (single due date)** or **Recurring (cadence)**. **Rolling period since completion** makes **Yearly** mean that the current edition was acknowledged within the last 12 months. Choose **Re-acknowledge when a new edition is published** to start a fresh task when a version is published, due after the number of days you set (30 by default). Earlier signatures stay in the history.

The system then tracks every person in the audience and creates their tasks automatically. Imported assignments keep their original audience: groups remain **Group** audiences, divisions become departments, and individual assignments remain specific people. Group and department membership is resolved automatically, so you can maintain the assignment by updating that group or department.

Schedules use the compliance timezone under **Admin** → **Notifications**. Journal calendar periods start at midnight on the first day of the period, independently of reminder delivery. Other cron-based obligations start at their scheduled fire; their previous period stays visible until the next fire.

## See who is overdue

1. Open the **Due & expiring** tab. The cards at the top show **Overdue**, **Expired**, **Due soon (30d)**, and **Open tasks**. Search by item or person, filter by **Status** or **Module**, and click a heading to sort the list. Click the item name to open that record — a certification opens the training record, a document opens the document, and so on. Certifications only count for active people — someone marked inactive or terminated in People drops off this list. Only the newest certificate per person and course counts: once someone is retrained, their older certificate for that course stops showing as expired.
2. Open the **Aging** tab to see how long items have been overdue, grouped into 0–7 days, 7–30 days, and 30+ days. Start with the oldest.
3. Open the **By person** tab and pick a person to see every requirement on their plate. Search the selected person's obligations or filter them by **Status** and **Kind**. Open an obligation to search and filter its resolved subjects.

## Tips

- Each person's own view lives on the **Mine** tab and on their profile, so they can see the same list you see.
- Requiring people to fill a custom form is also done here — see [Builder (custom forms & apps)](/help/builder) for how the two connect.
- A setup record used by an active obligation cannot be deleted, deactivated, or unpublished. Turn off or delete the obligation first, then retire the inspection type, assessment, document, or PPE type.
- Turning an obligation off keeps its history. Edit the obligation and disable it instead of deleting it.

## Audience exclusions and training validity

In the obligation drawer, choose **Worker type**: **Employees**, **Contractors**, or **All worker types**. New people-based obligations start with **Employees**. The selection uses the classification on [People](/people). **All worker types** also includes unclassified people. Equipment and PPE policies track items and do not use this filter. Job-title sign-offs apply it to the people holding the title.

Build **Audience** next. Then use **Exclude from audience** to remove a person, group, department, crew, role, trade, or site. Exclusions always win. For example, include a **Group**, then exclude one **Person** to require everyone in that group except that person. The worker type limits every included group and individual. For example, **Employees** with **Everyone** means all active employees. Inactive people are hidden from the picker; saved person targets remain and become active again if the person is reactivated. Changing the worker type refreshes current results and retires unsent alerts for the previous audience. Recorded past periods keep their saved roster; reconstructed history uses the current selection. Excluded people do not receive that obligation's task or compliance alerts.

For recurring training, choose **Completion window** → **Rolling period since completion**. **Yearly** means a successful completion within the previous 12 months. A matching passed quiz counts even if it was completed outside that assignment. Each person's next due date follows their own completion date. Failed, deleted, future, or expired evidence does not count. Use **Calendar schedule** only when a fresh completion is required in each calendar period. Document acknowledgements and activity schedules keep their calendar periods.

A missing, expired, or expiring certificate requirement shows **Booked** when the person is registered for an upcoming, unfinished class for that course. The class date appears beside the status. Booking uses the same active class roster as **Training — Missing**. It is a remediation plan and does not count as a completed certificate in the compliance percentage. A person with a current certificate keeps **Completed**, their compliance percentage, and the upcoming class date. Removing the booking, cancelling the class, or moving it to a different course updates the status. A cancelled attendee or no-show is not booked.

The **Obligations** table uses even-height rows and single-line kind labels. Long titles, audiences and cadences show their full text on hover. On a narrow screen, swipe the table sideways to reach every column. Open a title to review its complete details.

## Document editions and skill conditions

For a document obligation, choose **Latest published edition** (the first option) to follow the latest version, or choose a published version to pin the campaign to it. Existing requirements now follow the latest edition. **Acknowledge** opens and signs the required edition. A signature on another edition does not satisfy a pinned campaign. Keep separate campaigns when their editions or deadlines differ.

For a skill requirement, choose the skill type, then **Add qualification condition**. Select an existing **Additional field**, comparison and required values. **Equals** compares the whole value. **Contains every item** requires all comma-separated items; **Contains any item** accepts one. Existing values such as F/H/V/O or F,H,V,O are treated as separate items. To require Flat and Horizontal, use **Position**, **Contains every item**, and **F, H**. All conditions must match the same valid ticket. Missing values do not qualify. Type-wide constants and inherited authority fields use the same effective values shown on the employee ticket. A field used by an obligation cannot be deleted until its condition is removed.

Certificate requirements accept valid earned or manually recorded credentials. A quiz that grants a certificate can satisfy that rule through the resulting credential; assigning a separate quiz obligation is an additional requirement. Turning off a quiz obligation keeps the quiz, attempts and certificate issuance available.

## Fixed calendar deadlines

Use **Calendar schedule** when everyone must finish in the same calendar period by a particular date. For example, to require a quiz annually by December 31:

1. Choose **Recurring (cadence)**.
2. Set **Completion window** to **Calendar schedule**.
3. Set **Cadence** to **Yearly**.
4. Under **Due by**, choose **Month**, **Day of month**, and **Deadline time**.
5. Save the obligation. A successful completion anywhere in the current year counts. A missing completion becomes overdue after that deadline. The new calendar year starts a new requirement.

**Monthly** can be due by the 15th or the last day. **Quarterly** lets you choose month 1, 2, or 3 of each quarter and a day. **Weekly** lets you pick the weekday. **Daily** lets you pick the time. Days beyond the end of a short month use its last day, including February 29 deadlines in non-leap years. All deadlines use the compliance timezone under **Admin → Notifications**.

Choose **Rolling period since completion** instead when a qualification must remain current. The periods are days, weeks, calendar months, quarters (three calendar months), and years (12 calendar months). Each person’s next due date follows their own last successful completion. A monthly completion on January 31 is valid through February 28 in a non-leap year. Choose **One-time (single due date)** for a requirement with one specific due date that does not repeat.

## Repeat every few years

Use **Repeat every** beside **Cadence** for a requirement that comes round every few days, weeks, months, quarters, or years.

1. Choose **Recurring (cadence)**.
2. Set **Cadence**, for example **Yearly**.
3. Set **Repeat every** to the number of periods, for example **3**. The field shows **years**.
4. Save the obligation.

With **Rolling period since completion**, a completion stays valid for the whole stretch: every 3 years means a completion within the last 3 years. Each person's next due date is 3 years after their last completion.

With **Calendar schedule**, the periods are counted from when the obligation started. An obligation created in 2026 with every 3 years runs 2026–2028, then 2029–2031. The **Due by** date falls in the last year of each stretch, so **December 31** means December 31, 2028. Inspections, journals, and hazard assessments count their quantity across the whole stretch. Scheduled apps use their own cron timing, so they do not offer **Repeat every**.

## Due after an event

Choose **One-time (after an event)** when each person must finish something within a set number of days of their own event. For example, WHMIS within 30 days of being hired. Training and document acknowledgements offer it.

1. Choose **One-time (after an event)**.
2. Under **Starts from**, choose the event:
   - **Hire date** uses the hire date on the person's [People](/people) record. People without a hire date stay required, with no due date, until one is added.
   - **Joining this requirement** starts when the person first falls under the audience, for example when they move into the department. Everyone already in the audience starts on the day you save. Someone who leaves the audience and comes back starts again.
   - **Job title assigned** starts when the title you pick was given to the person. Only people holding that title are required.
   - **Added to a people group** starts when the person joined the group you pick. Only members of that group are required.
3. Set **Due within (days)**. Use 0 for the same day.
4. Under **Earlier completions**, choose **Must be done again after the event** or **Any completion counts, even from before**. For example, use the first so a rehired worker redoes orientation; use the second so an existing certificate still counts.
5. Save the obligation.

Each person gets their own due date. They show as overdue the day after it passes. The audience still applies, so a job title or group event only covers people who are also in the audience.

## Track journal targets

Choose **Journal requirement** → **One journal each weekday**, **One journal every calendar day**, or **One journal each worked day (weekdays when unknown)**. Each required date needs its own submitted journal. Two journals on Tuesday do not cover a missing Monday. Drafts and future-dated journals do not count yet. A missing past date is overdue; today's journal is due by midnight in the compliance timezone. The weekly view shows completed required dates against the week's target. Required dates start when the obligation starts and no earlier than the employee's recorded hire date.

**One journal each weekday** means Monday to Friday. **One journal every calendar day** also includes weekends. **One journal each worked day (weekdays when unknown)** uses optional work-day decisions supplied through the public API. An explicit day off removes that date; an explicit worked Saturday includes it. Missing decisions use Monday–Friday and show **Work-day data missing; weekdays used**. The app does not guess time off from a missing feed. This feature does not require a particular payroll provider.

Choose **Number of journals per period** for a quantity target rather than a per-date requirement. Existing history keeps its original rule.

A journal target such as **5 per week** counts submitted journals from Monday through Sunday. The default deadline is Sunday at **23:59** in the compliance timezone. It is not overdue on Monday morning. Drafts do not count; submitted journals still count after archiving.

1. Give each requirement a clear audience name, such as **Foremen — Weekly journals**.
2. Set **Quantity per period**, **Compliant threshold (%)** and **Due by**. A threshold of 80% with a target of 5 means a minimum of 4; the page shows that minimum separately.
3. Open the requirement to see its dates, deadline, each person’s **2 / 5 submitted** progress and **Last journal** date. **Submission progress** averages individual progress; extra journals from one person do not cover another person’s missing work.
4. Choose **Compliance history** to review previous periods and filter by employee.

**Mine** and **By person** also show journal counts and period dates. In **Overview**, journal progress can rise during the week even before anyone has met the full target.

## Review compliance history

1. Open a recurring requirement and choose **Compliance history**. You can also use that link beside a requirement in **By person** or **Mine**.
2. Choose **Completed periods**: 3, 6, 12 or 24. The default is 12. Only periods after the requirement was created are included.
3. Managers can select an employee, search people or period dates, and filter **Met** or **Unmet**. Employees see only their own history. Use the page controls to see more results.
4. Read each period’s dates, result, submitted or completed count, target and deadline. **Targets met** compares completed targets with all displayed person-period targets.

**Recorded rule** keeps the last rule and assigned people captured during that period, even after later target or group changes. **Reconstructed** means no saved rule exists for that older period, so the current rule and audience are used. Evidence is read again: later corrections can change old counts. History reads never send reminders or replace the current scoreboard.

History applies to separate daily, weekly, monthly, quarterly, yearly and cron periods. Rolling validity, continuous expiry and one-time requirements remain in current compliance; they do not have separate calendar targets.

Saved completed periods remain available after a requirement changes to rolling validity or a one-time deadline. Periods that ended while the requirement was paused or deleted do not count as missed targets.`,
  },
  {
    slug: 'builder',
    title: 'Builder (custom forms & apps)',
    group: 'Administration',
    iconKey: 'clipboard-check',
    summary:
      'Create your own forms and apps, publish them, assign them, and automate what happens after.',
    keywords: [
      'builder',
      'forms',
      'apps',
      'templates',
      'designer',
      'publish',
      'flows',
      'automations',
      'responses',
      'checklists',
      'wizards',
    ],
    requiredPermission: 'forms.template.read',
    body: `Builder lets you create your own forms, checklists, wizards, and mini-apps — no developer needed.

## What this is for

When the built-in modules do not cover something — a site orientation form, a vehicle checklist, an equipment register — build it here. You design the form, publish it, decide who must fill it, and automate what happens when they do.

## Where to find it

Open [Builder](/apps) from the sidebar. People who can build templates see every live app, including **published**, **draft**, and **archived** apps. Everyone else sees only published apps allowed for the role they are currently using.

Every Builder response uses **Location** from the shared Locations catalogue. Workers can choose a customer, project, site, or area. Apps attached to a Hazard Assessment inherit the assessment's Location, so do not add a second site field to those apps.

## Create and publish a form

1. Open [Builder](/apps) and click **New app**.
2. Choose one app structure or ready-made starting point, enter the **App name**, then click **Create app**. There is one creation action for every starting point.
3. In the designer, open the **Build** tab. Under **Add an element**, drag a field onto the exact section where it belongs. The section highlights before you drop. You can also select a section and click the field to add it there.
4. Click a field to set its label, whether it is required, and any logic.
5. Drag a field by its grip to reorder it or move it to another section. You can also choose **Move to section…** in the field properties. Fields cannot move into or out of a repeating section because repeating answers are stored differently.
6. Use the other tabs — **Record behaviour**, **Records list**, **Record actions**, and **Access** — to control how records act and who can open them. On **Access**, leave the role list open for everyone or choose the exact roles that may find and use the app.
7. When it is ready, click **Publish v1**. Until you publish, only builders can preview, edit, or inspect its records. A draft cannot accept live entries.

The language picker in the designer toolbar controls which translation you are editing. Add field labels, help text, section titles, option labels, and workflow step titles for each enabled workspace language. The canvas and preview show the selected language. Workers see their own language when a translation exists, then the workspace default when it does not.

Use **Risk matrix** when a response needs a scored likelihood-and-severity rating based on the workspace risk matrix. Use **Rating grid** for an ordinary set of choice rows; it does not add a compliance score.

Under **Data**, a **Lookup** searches its full data source as the worker types. **Results per search** controls the size of each result set. A **Data table** has its own search and pages; **Rows per page** controls each page. For a grouped **Metric**, **Groups shown** limits only the chart. Counts, sums, averages, minimums, and maximums always use every matching record the worker is allowed to see.

Use the single **Photo** field for every photo question. Under **Photo options**, choose whether the worker can add several photos, set the maximum, and turn on **Enable AI safety analysis** when you need it. Workers tap **Take photo or upload** to use the camera or choose pictures from their phone's photo library. Every photo supports the same pencil button for captions and freehand markup, the trash button for removal, and arrow buttons for reordering. Captions, markup, and order appear in generated PDFs and Flow photo fields. An AI review belongs to the exact attached photos, so replacing, adding, removing, or reordering a photo clears the old review.

For a **Diagram / sketch** field, build a reusable **Symbols** library so workers insert ready-made parts instead of drawing everything freehand. Open the field, tap **Add symbol**, draw the part on the capture canvas, tap **Save**, then give it a short name. Workers see each name above their canvas and tap to drop a copy they can move and edit. Symbols belong to the field, so draw whatever the form needs — crane parts for a lift plan, icons for a site map, or anything else. Workers with AI access also get **Draft with AI** on that canvas: they describe the diagram and the AI inserts an editable starting point they must review before saving.

For a text field that must follow a fixed code format, open its validation settings and use **Fixed-format pattern**. Start the pattern with **^**, end it with **$**, and use exact repeats such as **{2}** or **{4}**. The designer rejects variable repeats and alternate branches so a saved pattern cannot slow down form submission.

Publishing again later creates the next version. Old submissions keep the version they were filled on.

## Build or edit with AI

If AI is enabled and you have permission to use it, click **AI** in the designer.

1. Describe the form or change you want, then send the message.
2. Review the assistant's proposed form and click **Apply to builder**. Nothing is published by the assistant.
3. Click **History** to reopen a saved chat. Use **Search chats** and **Load more** to find older chats.
4. In a long chat, click **Load older messages** to read earlier messages.
5. Review the applied draft in the designer, then click **Publish** only when it is ready.

If a person has several roles and switches roles in BeaconHS, the app gallery, pinned apps, records, and form links immediately follow the role they are acting under. A template builder can still open every app to maintain it, but can only create a live entry after the app is published.

Builders can review records belonging to a draft or archived app, but those records are read-only. Publish the app before testing live entry, workflow, comment, monitoring, or record-action behaviour.

When you fill a published app — step by step or on its record page — the badge at the top shows where the answers are. **Saved on device** with **Pending** means they are on this device and waiting to send. **Synced** means BeaconHS has them. Answers survive a lost signal or a closed tab and send automatically. You can leave and resume the entry from **In progress**. If the same draft was changed in another tab or on another device, BeaconHS stops the older copy from overwriting it and asks which copy to keep. See [Filling out forms](/help/forms).

The first publish also generates the app's **PDF template** — the document its record downloads and flow attachments use. Admins can restyle it (or generate one for an older app) under **Admin → PDF templates**.

## Assign the form to people

Filling a form on a schedule is tracked by the compliance engine.

1. In the designer, open the **Assign** tab.
2. Click **Create an assignment**. This opens a new obligation with the form pre-selected.
3. Pick who must fill it and on what cadence, then click **Create obligation**.

Anyone with access can also open and fill the app straight from the gallery. That is an on-demand entry and does not clear a scheduled obligation. To complete a required app, open **Compliance** → **Mine** and use **Open app** on that exact obligation. See [Managing compliance](/help/compliance-management) for tracking who is behind.

## Automate with Flows

Flows run automatically when things happen on your form.

1. In the designer, switch the surface from **Build surface** to **Flows**.
2. Add a trigger, like **A record is submitted** or **A field matches a condition**.
3. Connect actions, like **Send email**, **Create CAPA**, **Notify role**, or **Export PDF**.

Changes to a flow save automatically, including removed sections and recipients. Watch **Saving…** change to **Saved** in the toolbar or settings panel before refreshing or leaving. If you see **Not saved — retry**, select it to retry; your edits stay in the editor and the error explains what needs fixing. **Save** in the toolbar saves pending changes immediately. The same behaviour applies to built-in modules and custom apps.

Rename a flow from its pencil button. Flow names can be up to 200 characters.

Starter templates only appear when their actions and fields fit the app or module. For a built-in module, the starter uses a supported completion trigger. Training class email starters use **A manager clicks Email class**, so creating a draft does not send an initial email.

Watch for the amber warning bar above the canvas. It appears when a flow would do something that saves cleanly but behaves badly — most often attaching the record PDF to **A record is created** on hazard assessments or site inspections. Those records are started empty and filled in afterwards, so the attached PDF is blank; use **A record is submitted** to send the finished document. The warning never blocks a save, so you can keep the setup if you meant it.

For **Send email**, **SMS (text)**, and **In-app notification**, recipients are split into **Always included** and **Conditional recipients**. Each conditional row shows its location, department, or assignment rule. Search by recipient or condition and use **Previous** and **Next** for long lists. Click a recipient row to open its settings. This is the same editor for built-in modules and custom apps. **Always included** means included whenever that message action runs; conditions elsewhere in the flow still apply.

For **Send email**, **Sender** chooses who the email appears to come from. **BeaconHS** uses your workspace's usual sender — right for system notices. **Submitter** shows the person who submitted the record (as their name via BeaconHS) and sends replies to them.

Under **Delivery**, turn on **Each recipient gets their own copy (recipients cannot see each other)** when the email goes to several people who should not see each other's addresses. Each person then receives a separate email, and every copy is listed on the record. New **Send email** steps start with this on. Leave it off only when everyone should be on one shared message, like a small team thread.

You can also create separate named flows: connect the trigger to a **Condition**, set the relevant field (for example **Location**) to the required value, then connect **then** to the action. Leave **else** unconnected when no action should run for other values. Use the same pattern for any available record field.

For **Send email**, recipients can follow the record. **The record person's manager** follows the reporting manager of the person or user in the selected field. **A People group in the record person's department** reaches only group members in the same department as the selected person field. **A contact for the record location** sends only when the selected contact belongs to the location in the selected record field. **A recipient for a matching audience** copies the selected assignment’s audience selectors into the flow. Later changes to that assignment do not change who receives emails. Group membership still follows the selected groups. Review the saved audience before enabling a flow. These options let one flow replace separate rules for every department, project, or assignment.

Select **Available fields** in the Flows toolbar or a section’s settings to open the field reference. Search by field name or marker, filter by **Field type**, and use **Previous** and **Next** for more fields. Select the copy button beside a marker and paste it into the email subject, message text, or spreadsheet cell. For example, a hazard-assessment subject can use \`{{project_name}}\` and \`{{occurred_at}}\`. Markers use the current record’s values when the flow runs; an empty field stays blank. The reference follows the selected built-in module or custom app.

To send a filled Excel form, add an **XLSX template** under **Spreadsheet attachments**. Cells containing a field marker such as \`{{site_name}}\` are replaced with the record value. Add an optional **Include only when** rule for site-specific or client-specific forms. Each condition has **Record field**, **Comparison**, and **Value** controls. For example, choose the location field, **equals**, and the required location value. On narrow panels the value appears below the comparison so it stays visible. Use **Add clause** for more rules, choose **all of** or **any of**, and use the trash button to remove a condition. These changes save automatically; wait for **Saved** before leaving. Hazard-assessment templates can also use \`{{SIGNATURE-NAME}}\`, \`{{SIGNATURE-VALUE}}\`, and \`{{AdditionalInformation['Question text']}}\`.

**Export PDF** saves the generated file on that form response. The response list shows a **PDF** badge when it is ready. Running the action again replaces that response's previous generated file.

Use **Start another form** to choose a published target app. Each run creates one draft and carries over the source record's owner, person, and Location. The quick **Record actions** panel offers only actions that are complete as soon as they are added; configure actions that need recipients, fields, statuses, or a target app on the full **Flows** surface.

Webhook actions send the record payload as JSON to a public **HTTPS** URL. BeaconHS owns the request headers, rejects local or private network destinations when you save the flow, and checks the destination again every time the flow runs.

## See the responses

Every submission lands in [Form responses](/apps/responses). Filter by app and status, open any record, or click **Export CSV** to download the list.

The [Builder gallery](/apps) is paged for large workspaces. Search app names or descriptions, filter by app type, then use **Sort** and **Direction** to change the order. Open an app to see its records. On that record list, search by record ID, subject, Location, or submitter; filter by status; and click a column heading to sort. Your search, filters, sort, and page stay in the address so a shared link opens the same view.

Inside a response, use **Response** for the saved answers and workflow. If the response created corrective actions or incidents, search and filter each list under **Spawned from this response**. Use **Comments** to search the full discussion or post a new note. Use **Audit trail** to search and filter the complete change history. A monitored response also shows the complete **Check-in history**, with search, kind, order, and page controls.

## Monitor timed sessions

Set up monitoring entirely in **Flows**:

1. Connect **A record is submitted** to **Start monitored session**.
2. Set the check-in interval, grace time, optional duration, and whether a location is required.
3. Add **A monitored session is overdue** as another trigger.
4. Connect it to **Notify role** or another real escalation action.

Open [Monitored sessions](/apps/sessions) to review every timed Builder session you are allowed to see. Search by worker or app, filter by status, and sort the table. An overdue next check-in is shown in red. Open the worker's row to review the live session record.

## Review person transcripts

Reviewers can open [Form transcripts](/apps/transcripts) to find a person and see every form they participated in or signed. Search and sort the people list, then open a person. Their transcript can be searched, filtered by record status, sorted, and paged without changing the all-time summary above it.

Capture steps assigned only to the person filling in the form are navigation pages. They do not appear as pending approvals on a saved response unless a workflow action has been recorded or the builder explicitly enabled review. Required workflow signatures and steps assigned to another reviewer still appear in the workflow card. The Fall Protection Plan keeps its four capture sections and its Supervisor signature inside the form.

For a signature field that belongs to the person creating the form, open its **Default** settings and choose **Creator's saved signature**. Automatic filling applies only to a new response when the creator has enabled it in Account. With the button setting, the creator chooses **Use my saved signature**. Existing signatures are kept. Other people’s signature fields must remain without this creator default. Workflow sign-offs still require their normal signing action.`,
  },
  {
    slug: 'user-access',
    title: 'Inviting users and managing access',
    group: 'Administration',
    iconKey: 'users',
    summary: 'Invite members, assign roles and scope, suspend access, and resend expired links.',
    keywords: [
      'users',
      'invite',
      'resend invite',
      'membership',
      'roles',
      'scope',
      'permissions',
      'suspend',
      'access',
      'login',
    ],
    requiredPermission: 'admin.users.manage',
    body: `The Users area controls access to this workspace. It does not let tenant administrators take over a person's global account.

## Invite a member

1. Open [Users](/admin/users).
2. Click **Invite user**.
3. Enter the person's work email and optional display name.
4. Pick an initial role and scope when needed.
5. Click **Send invite**.

The membership stays **invited** until the person opens **Accept the invitation and sign in** in their email. The one-time link expires after 7 days. Signing in another way does not activate it.

## Find a member or role

On **Users**, use the search box to find a name, email address, tenant display name, or assigned role. Use **Status** to show active, invited, or suspended memberships. Click a column heading to sort the current list.

On **Roles**, search by role name or description and use **Type** to show built-in or custom roles. The list shows each role's permission and active-member counts.

To allow equipment check-in and check-out without equipment editing, open the role’s **Permissions** tab. Under **Equipment**, enable **Check equipment in/out**, then save. Leave **Manage equipment** off when the role should not edit equipment or its setup. This is a standard role permission; it is not granted to all employees by default.

To let a role see every incident or hazard assessment but change only their own, open the role's **Permissions** tab:

1. Under **Incidents**, turn on **View all incidents** and **Edit own incidents**. Leave **Edit incidents** off.
2. Under **Hazard assessments**, turn on **View all hazard assessments** and **Edit own hazard assessments**. Leave **Edit hazard assessments** off.
3. Save.

"Own" means the incident the person reported, or the assessment they started. **Edit incidents** and **Edit hazard assessments** still edit every record the person can see. Closing an incident needs **Close incidents**, and investigation needs **Investigate incidents**.

## Resend an expired invitation

1. Open the invited member from [Users](/admin/users).
2. Click **Resend invite**.
3. Check the confirmation message that the invitation email was queued. Tell the person to use the newest email within 7 days.

An invitation cannot reactivate a suspended member or a suspended workspace. Each workspace invitation activates only that workspace.

## Change tenant access

Open the member to manage only this workspace's settings:

- **Display name in this tenant** changes how the name appears here.
- **Person record** links the login to the right employee record.
- **Roles & scope** controls what the member can do and which records they can reach. For a Shop supervisor reviewing journals, give **View journals in assigned scope** and set their data scope to the **Shop** department. Assign employees to Shop in the source system when their People records are synced; otherwise assign the department in **People**. An empty department adds no colleagues’ journals. They can see Shop employees’ journals and their own. **View all journals** is only needed for tenant-wide access.
- **Permissions** adds a specific grant or denial when a role needs an exception.
- **Suspend member** blocks this workspace without changing the person's other workspaces.
- **Reactivate** restores a suspended membership.
- **Reset password** sends an active member a one-time reset link. Administrators never see or choose the member's password.
- **Remove from tenant** revokes workspace access and removes its role assignments and permission overrides. Their linked employee record is released so you can link it to another account. The person disappears from the member list. Saved safety records keep their original author and inspector history. Their global account and other workspace memberships remain available. To bring them back, invite them again and assign the roles they now need.

Pending invitations cannot be marked active by an administrator. The person must prove control of the invited email by using the one-time link.

A platform-level workspace suspension blocks normal member access, pending invitations, API keys, public kiosks, live badge pages, and in-browser Word or PowerPoint editing and playback. Printed individual certificate links remain available so issued credentials can still be verified.

## Account security

Members manage their own account name and password under **Account settings**. Tenant administrators can send an active member a password-reset email from the member's **Overview** tab, but cannot see or set the password. Tenant administrators also cannot change a member's sign-in email, mark their email verified, sign out all of their sessions, or grant platform super-admin access.

Platform super-admins manage global identity from **Platform → Users**. Search by name, email, or tenant and use the view filter for multi-tenant, super-admin, or unassigned accounts. Open an identity to search and filter its tenant memberships. **Platform → Tenants** has the same search, status, sorting, and page controls for workspaces. Use these areas only for platform-level work.

## Tips

- Link the correct **Person record** before assigning self-scoped work.
- Give the smallest role and scope the person needs.
- Suspend access when someone is temporarily away. Remove the membership when their workspace access should end. Saved record history is preserved.`,
  },
  {
    slug: 'admin',
    title: 'Admin area',
    group: 'Administration',
    iconKey: 'settings',
    summary: 'The map of every admin tool: users, settings, notifications, integrations, and logs.',
    keywords: [
      'admin',
      'administration',
      'users',
      'roles',
      'permissions',
      'settings',
      'navigation',
      'audit log',
      'integrations',
      'api keys',
      'data export',
      'email templates',
      'direct printing',
      'issue reporting',
      'report an issue',
      'github',
      'cardpresso',
      'zebra',
      'evolis',
      'hid fargo',
    ],
    requiredAnyPermission: [
      'admin.users.manage',
      'admin.roles.manage',
      'admin.org.manage',
      'admin.api-keys.manage',
      'admin.settings.manage',
      'admin.audit.read',
      'admin.nav.manage',
      'admin.integrations.manage',
      'admin.data.export',
    ],
    body: `The Admin area is one page of tiles covering everything that configures your workspace. This article is a map — each tile has its own screens.

## What this is for

When you need to change how the app itself works — who can log in, what the sidebar shows, who gets alerts — the answer is almost always behind one of these tiles.

## Where to find it

Open [Admin](/admin) from the sidebar. You only see the tiles your permissions allow. The tiles are grouped into five sections.

## Organization

- **Users** — invite people, assign roles and scopes.
- **Roles & permissions** — define roles and what they grant.

## Workspace

- **Tenant settings** — branding, languages, regulatory terminology, and hierarchy. In **Branding**, **Primary color (hex)** sets the colour for individual document headers and document books. Press **Save settings**, then regenerate the draft PDF or publish the next version to use it. Already published PDFs keep their saved colour. Risk matrices are configured in each module's own **Manage** area.
- **Notifications** — who gets automatic alerts and how often reminders repeat. **Journal emails** sets who gets a copy when someone emails a journal entry. **AI briefs** sets how brief alerts reach their recipients.
- **Navigation** — reorder the sidebar and pin forms as modules.
- **Data sources** — reference lists and live data your apps bind to. Search by name, key, or description and filter by **Reference** or **Live responses**. Click **New data source** to create a reference list or a live source from an app; the form opens in a side panel. Inside a reference source, search its row values and its Builder references separately.
- **Data export** — audited CSV exports across modules and Builder apps. Search and filter the source catalogue, then sort it by name, group, or sensitivity. Builder app sources follow the role you are currently using; template builders can also export records from draft and archived apps for review.
- **Email templates** and **PDF templates** — branded emails and paper documents. PDF templates drive record downloads: every module ships with an editable default document, and each Builder app gets its own generated one the first time it is published. On the **Module print defaults** tab you pick which template each module's **PDF** button renders, and press **Generate default template** for any app that lacks one. Records without a template get a clean field-summary PDF. To start from an existing template, use **Duplicate** on its row, or **Save as copy** in the builder to keep your edits as a new template.

Every module that ships a template appears on that tab, and each one has a matching **Print / PDF** button on its record: incidents, hazard assessments, corrective actions, equipment work orders, equipment asset records, equipment checks, PPE inspections, PPE issue reports, journals, site inspections, training assessments, training classes, document sign-off sessions, management reviews, document book covers (**Document Book Cover (PDF)**), and the vehicle log month sheet.

Tables in a PDF template keep the same column widths on every page, so a long list that runs over a page break does not change shape halfway down, and the column headings repeat at the top of each page.

A table you drag in from **Tables** starts with each column sized to what it holds: dates, numbers and yes/no values get narrow columns, and names and notes get the room. To resize an existing table the same way, select any cell in it and click **Auto-fit columns** on the **Table** toolbar. Auto-fit replaces the table's current widths, so use it first and then fine-tune.

To change a column's width, select any cell in it and drag the handle on its edge — the column next to it gives up or takes back the space, so the table always fills the page. The **Table** toolbar also takes a width as a percentage if you would rather type it. Widths you set stay as you left them. If a table is narrower than the page, drag the handle on its right edge back out, or click **Fit to width** on the **Table** toolbar.

To delete a column, select any cell in it and click **− Col** on the **Table** toolbar, or press **Delete**. The whole column goes — its heading and its cell in every row — and the other columns widen to fill the page. A heading that spans the whole table stays and spans the columns that are left. **+ Col** adds a cell to every row the same way.

When you open a template, any table whose rows are out of line is repaired. Short rows get an empty cell and the columns are resized to fill the page. Nothing you typed is removed. Click **Save** to keep the repair.

Open a PDF template to get three tabs. **Design** is the drag-and-drop page builder. **HTML** shows the same document as code for people who would rather type it. It is laid out one block per line, with tags, attributes, text in quotes and record fields like \`{{driver_name}}\` in different colours. Line numbers, folding arrows and **Cmd/Ctrl + F** to find text help in long documents. Click **Format** to tidy the layout again after editing. Formatting changes only spacing that does not print. Edit there and switch back to **Design** to reload the canvas from your markup. **Preview** paginates the result on real paper with the header, footer, and page numbers. All three edit one document, so **Save** stores whichever tab you were last working in. Repeating rows (hazards, signatures, checklist items) are marked on the row itself. In the **HTML** tab, keep conditions such as \`{{#if …}}\` inside a table cell or around a whole table, never between cells: put \`data-if="field"\` on a row to show it only sometimes. **Save** explains which condition to move if one sits between cells.

## Edit labels, fields and layout

1. Open a template and choose **Design**. These tools work in ordinary field tables, such as a training class's **Session** section, and in repeating tables.
2. Double-click a cell to edit all its text together. Click between record values, or use the arrow keys to move the cursor, then type spaces, punctuation or your own labels. Press **Enter** for a new line. For example, put a space or **/** between the course name and course code. Record values have dotted outlines and stay intact as you type around them. You can still move, copy or delete a whole value without changing its field name.
3. In **Blocks**, drag a field or content block into the middle of any cell. Drag an existing field to another cell to move it. Empty cells can receive content too. Use **Layers** to select and rearrange nested content.
4. To make one value or label stand out, click it once. The **Text** toolbar appears above the page. Use **B** for bold, **I** for italic and **U** for underline, type a **Size (px)**, or pick a colour. Paragraphs, headings and cells also get align left, centre and right. The eraser button clears this formatting. A formatted record value keeps its formatting in **Preview** and in every printed PDF. For example, select \`{{total_km}}\` in a vehicle log and click **B** to print the totals in bold. To format only some words inside a cell, double-click the cell, select the words and use the small bar that appears.
5. Select content and open **Styles** for more: fonts, backgrounds, borders, spacing and sizes. Use **Select parent** to select the cell, row or table around it. **Settings** shows the selected element's properties.
6. Use **+ Row**, **− Row**, **+ Col** and **− Col** on the **Table** toolbar to change the grid. The arrow buttons move the selected row within its section. Row movement is unavailable when cells span more than one row. Deleting a label or record value removes only that content; select the cell itself to delete its column.
7. Use **Undo** or **Redo** to reverse or restore changes. Check **Preview**, then click **Save**. Reopening a saved template keeps the labels, fields and styles.

Moving a value outside its repeating row changes which record supplies it. Keep attendee fields inside the attendee row, for example. The same editing controls are available in **Email templates**.

## Configure direct card printing

1. Open **Admin**, then **Direct printing**.
2. Open the provider used by the Card Studio design: **cardPresso Web Print Server**, **Zebra Browser Print bridge**, **Evolis SDK bridge**, or **HID FARGO SDK bridge**.
3. Enter the tenant's HTTPS service URL and printer name. For cardPresso, also enter the WPS login, card document, image item IDs, and both credentials. For the other providers, enter the secured bridge access token.
4. Turn on **Enable this provider**, then click **Save provider**. Secrets are encrypted in the database; leave a secret box blank later to keep the stored value.
5. Open an issued ID badge, course wallet card, or external certification wallet card and use the matching **Print with…** button.

On **Notifications → Rules**, each delivery channel shows whether its provider is **Ready**, **Not set up**, or **Disabled by platform policy**. Disabled means a platform kill switch is active; it does not mean the saved credential is missing. Turn a category **Off** to stop every automatic in-app, email, push, and text alert in that category, including alerts already waiting in a queue. Compliance status refreshes automatically every minute and after recorded changes. Under **Compliance reminder schedule**, turn **Automatic reminders** **Off** to pause reminders while keeping the scoreboard current. The saved schedule controls when new overdue, expiring and scheduled-form alerts can be delivered. Equipment maintenance reminders have their own switch and schedule under **Equipment → Maintenance → Reminders**. Pausing reminders cancels waiting compliance alerts. Turning reminders back on does not resend alerts from the paused period. Use the category switches to control each category’s channels and recipients separately.

For crew signing, open **Admin → Notifications → Hazard assessment signing**. Enable the category and choose **Email**, **Push**, or **SMS** alongside **In-app**. Requests go only to the unsigned crew members selected on the assessment; role, group, and escalation audiences do not apply. This does not send anything automatically when an assessment is created. Workers allow push on each installed PWA device from **Notifications → Preferences**. SMS and email need a configured provider.

## Set workspace languages

1. Open **Admin**, then **Tenant settings**.
2. Under **Languages**, enable every language members may choose.
3. Choose the **Default language**. The default is always enabled and is used by members who choose **Use tenant default**.
4. Click **Save settings**.

Members choose their own language under **Account settings**. Their choice applies only to this workspace. If you disable a language, BeaconHS clears member choices for that language and those members return to the workspace default. Tenant-wide generated documents and group recap emails use the workspace default.

## Set the local authority and legislation

1. Open **Admin**, then **Tenant settings**.
2. Under **Regulatory terminology**, enter the authority name and abbreviation used in your jurisdiction.
3. Enter the governing legislation name and abbreviation.
4. Put any additional acts, regulations, standards, or client requirements under **Other applicable legislation**.
5. Click **Save settings**. Incident screens, regulatory notices, and compliance labels use the saved terminology.

## Build People groups

People groups are the one reusable group list across BeaconHS. The same groups are available in notification rules, Flows, role-based record access, and **Send email** dialogs.

1. Open **People**, then **Groups**.
2. Search by group name or description, or click **Add group**.
3. Open the group. Enter its name, description, and colour, then click **Save**.
4. Under **Members**, move people into the group and save the membership list.

BeaconHS blocks deletion while a People group is used by a notification rule, Flow, or role scope. Remove those references first, then delete the group.

## Integrations

- **AI**, **Email**, and **SMS** — pick a provider and store its credentials securely.
- **Integrations** — sync data in and send events out to other systems.
- **API keys** — credentials for the public REST API. Search by key name or prefix and filter by active, expired, or revoked status. Choose the smallest permissions and explicitly select every Builder app the integration may access; forms permissions alone expose no apps. After you click **Generate**, copy each highlighted secret before you dismiss it; a secret is shown only once. Write requests require an **Idempotency-Key**, and keys are rate-limited. API keys stop authenticating while the workspace is suspended or archived.

Open an integration connection and choose **Settings**, **Schedule**, or **Run history**. **Settings** holds credentials, source mappings, and ownership rules. **Schedule** controls automatic runs. **Run history** has search, status and preview filters, and page controls. **Run now** and **Preview** stay at the top.

For an inbound data-sync connection, the schedule controls automatic runs only. A connection set to manual still owns the records it imported, so source-managed fields stay read-only. Use **Delete connection** only when you want those records handed back to manual management. Deleting the connection keeps the imported records; it removes the source ownership link.

A SQL inbound connection can map more than one table into **Locations & Projects**. Customers become locations. Jobs become projects under their customer.

## Connect equipment trackers

1. Open **Admin**, then **Integrations**. Add a tracking provider from the catalog. **Fleet Complete / Powerfleet Unity** is one supported provider.
2. On **Settings**, enter the provider's API-account credentials and click **Save settings**. Credentials are encrypted. For Unity, leave **Fleet user ID** blank only if the account can access exactly one fleet. Choose **Coordinate units** after checking a known position; TELUS Unity has been verified to return decimal degrees.
3. Click **Run now**. Check **Run history** for a successful run. Return to **Settings**, then open **Tracker assignments**.
4. Search by source asset name, device serial, VIN, or equipment tag. Use **Assignment** and **Tracker health** to review the inventory.
5. Choose existing equipment and click **Save link**. **Use suggested** fills an exact, unique asset-tag or VIN match; review it before saving. To leave a tracker out, select **Exclude tracker** and click **Save link**.
6. Open **Schedule**. Choose **Every 5 minutes**, enable the schedule, and click **Save schedule**. Return to **Settings** to set **Tracker stale after (minutes)** to match the devices' reporting schedule. The default is 24 hours; a successful integration run never resets the GPS observation time.
7. Open **Equipment**, then **Map**, to review linked equipment locations.

Click a source asset name on **Tracker assignments**. Choose **Map**, **GPS history**, or **Tracker details**. Source history includes observations collected before it was linked. Equipment history starts when its link takes effect. Unlink an equipment item's current tracker before assigning another. Moving a tracker preserves earlier observations and does not rewrite custody history.

**Trackers checked** counts the existing inventory refreshed by a run. **New trackers** counts newly discovered devices. **New GPS observations** counts only new readings saved; repeated readings are not added again. Scheduled polls save one run summary without per-tracker run details. Manual runs and previews keep those details for review.

GPS history and completed integration runs default to 90 days of retention. The nightly cleanup removes older history and run details. It keeps tracker inventory, last-known positions, active runs, and manual custody records. A platform super-admin can change these windows under **Platform → Database**, using **Equipment GPS history** and **Completed integration runs**. A blank window keeps history forever.

Tracking integrations supplement equipment records. They do not claim source ownership, rename equipment, archive equipment, update manual meters, change its assigned location or holder, or mark missing equipment as found. The register's ownership and missing-record policies do not apply to tracker observations.

Unity collects available history in windows of 1–24 hours per run. **History window (hours)** defaults to 24. Later runs overlap ten minutes and resume from the last successful window after an outage. Source retention and reporting schedules determine what history is available. Failed pulls preserve the last position and resume point; review the run error instead of treating retained coordinates as current.

A **Database (SQL)** connection and an **External SQL database** automation both require **Use SSL/TLS**. If the host is an IP address, enter the **TLS certificate host name** from the database certificate. For a private or self-signed certificate, paste the **Pinned CA certificate**. On-prem private hosts also have to be allowlisted by the platform operator.

## Check outbound deliveries and re-send failures

Open an outbound automation under **Admin → Integrations**. **Delivery history** lists every record it sent, with search, a **Status** filter, and page controls. **Delivered** means the other system accepted it. **Failed** shows the error from the other system. **Not delivered** means BeaconHS published the event but the delivery never landed. Fix the connection first, then click **Re-send** on the failed row. Re-sending never posts twice: destinations that support it replace their earlier rows.

## Send training class schedules to another system

The **Training class schedule changed** trigger sends the full schedule when a class is created or its roster, dates, days, hours, course, or instructor changes. Each item has the class details and the linked instructor's employee ID and department, along with one active attendee's details. An empty roster still sends the class and instructor details. The destination decides whether to book the instructor. Cancelling or deleting a class sends that status so the destination can remove the bookings. Edits settle for a few seconds before BeaconHS sends one update with the latest state.

1. Open **Admin → Integrations** and add an outbound automation.
2. Choose the **Training class schedule changed** trigger.
3. Choose the **HTTP / REST request** destination. Set **Method** to **PUT**, enter the other system's HTTPS **URL** (it can contain tokens like {{classId}}), and turn on **Send one request for the whole event** so each delivery carries the complete schedule in one request.
4. To remove cancelled or deleted classes at the other end, set **Method override field** to **status** and **Method overrides** to **cancelled=DELETE, deleted=DELETE**.
5. Add the other system's token under **Auth header value** if it needs one, then turn the automation on and save.

If the other system accepts a delivery but skips some rows, it can say so in its reply. Those notes appear in **Delivery history** and on the class itself. A person with no employee ID is still sent in the schedule, and the class warns **Not booked: no employee ID** so you can add the ID on their person record.

## Configure AI

1. Open **Admin**, then click **AI**. Platform super-admins set the shared default under **Platform AI**.
2. Choose the **Provider** and enter its API key.
3. Choose the fast and smart models. Use **Load models** to read the provider's available model list, or enter the exact model IDs.
4. For **Custom (OpenAI-compatible)**, enter a public **HTTPS** base URL with a valid certificate. Private, local, reserved, and unresolvable addresses are blocked. Named providers can use their built-in address by leaving **Base URL** blank.
5. Turn on the provider and click **Save AI settings**.
6. Click **Test saved connection** and confirm the model replies.

Every AI feature in this workspace uses the provider and models saved here, including the Assistant, Builder AI, Insights cards, and [AI briefs](/help/ai-briefs).

## Track AI usage and set a budget

1. Open **Admin**, then **AI**, and click **Usage**.
2. Read **Tokens**, **Calls**, and **Monthly budget** for the month. **By feature** and **By model** show where the tokens went.
3. Use the **Month** filter to look at an earlier month. Search or filter the call list by **Feature** or **Outcome**.
4. To cap spending, go back to **AI** and enter a **Monthly token budget**, then click **Save AI settings**. Leave it blank for no limit.

Months run on UTC time. When the budget is used up, AI features stop until the next month starts. Scheduled briefs still send, with a note that AI is paused.

The platform policy can let tenants choose their own provider, force every tenant to use the platform provider, or disable AI everywhere. API keys are encrypted at rest. Removing a key disables that saved provider; it does not bypass a platform default that still applies.

## Configure in-app issue reporting

Platform super-admins choose the product GitHub repository that receives in-app defect reports. This is not a per-tenant tracker.

1. Open **Platform**, then click **Issue reporting**.
2. Enter the **Repository owner** and **Repository name**.
3. Enter an **Access token**. A fine-grained token needs **Issues: Read and write** on that repository. A classic token needs **repo**, or **public_repo** for a public repository. Leave the field blank to keep a saved token.
4. Optionally add **Default labels**. Each label must already exist on the repository. Turn on **Search open issues first** if you want matching open issues shown instead of a duplicate.
5. Turn on **Enable reporting** and click **Save**. Save checks that the token can read the repository and list issues, and that every label exists.

The **Report an issue** button appears in the top bar for people who can use it, only after a repository and token are saved. AI must also be configured, because triage uses the workspace AI provider. Filed issues are generalized and personal data is removed first. See [Report an issue](/help/report-issue).

## Configure the platform email provider

Platform super-admins set the default provider used for sign-in links, invitations, password resets, and tenants without their own provider.

1. Open **Platform**, then click **Platform email**.
2. Choose the **Policy**. **Tenants choose their own (recommended)** lets a tenant override the default. **Force the platform default for all tenants** sends every tenant's email through this provider. **Disable all email (kill switch)** is the emergency stop.
3. Choose the **Provider** and enter a verified **From email**. Enter **Reply-to** only when replies should go somewhere else.
4. Enter the provider credential. If you change providers, enter the new provider's credential in the same save. BeaconHS never reuses one provider's saved credential with another provider. An unauthenticated custom SMTP relay is the only exception and does not need a password.
5. Turn on **Enable the platform default provider**.
6. Click **Save platform email**.
7. Under **Send a test through the platform provider**, enter an address you can check and click **Send test**.

A successful test means the provider accepted the message. Check the inbox as well. Provider accounts can still suppress delivery when the sender or sending domain has not been verified. The global kill switch blocks test messages too. Platform tests are limited to five every ten minutes per administrator. Each tenant applies the same limit to its own test sends.

For custom SMTP in a production deployment, use a public, externally resolvable DNS hostname and a valid TLS certificate that matches that hostname. BeaconHS blocks private, local, reserved, unresolvable, and IP-literal hosts. Leave **Port** blank to use 465 with **Use implicit TLS (port 465)** turned on, or 587 when it is off.

## Configure a tenant email provider

This option is available only while the platform policy is **Tenants choose their own (recommended)**.

1. Open **Admin**, then **Notifications**, then **Email**.
2. Choose the **Provider** and enter its sender details.
3. Enter the provider credential. Changing providers requires the new provider's credential, except when the new custom SMTP relay is intentionally unauthenticated.
4. Turn on **Enable this tenant provider override**.
5. Click **Save email settings**.
6. Under **Send a test through this tenant's provider**, enter an address you can check and click **Send test**.

When the override is off, the tenant uses the platform default provider. Clicking **Remove key** removes the tenant credential and turns off the override; it does not stop email supplied by the platform default. Add a credential and enable the override again before sending another tenant-provider test.

## Configure the platform SMS provider

Platform super-admins set the default provider used for critical text-message notifications and manually requested signing messages.

1. Open **Platform**, then click **Platform SMS**.
2. Choose the **Policy**. **Tenants choose their own (recommended)** lets a tenant override the default. **Force the platform default for all tenants** sends every tenant's SMS through this provider. **Disable all SMS (kill switch)** stops all SMS immediately.
3. Choose the **Provider** and enter the required sender and provider account details.
4. Enter the provider credential. If you change providers, enter the new provider's credential in the same save. BeaconHS never reuses one provider's saved credential with another provider.
5. Click **Save platform SMS**.
6. Under **Send a test through the platform provider**, enter a full E.164 number such as **+15551234567**, then click **Send test**.

A successful test means the provider accepted the message. Confirm that the phone receives it. The global kill switch blocks test messages too. Platform tests are limited to five every ten minutes per administrator. Each tenant applies the same limit to its own test sends.

## Configure a tenant SMS provider

This option is available only while the platform policy is **Tenants choose their own (recommended)**.

1. Open **Admin**, then **Notifications**, then **SMS**.
2. Choose the **Provider** and enter its sender and account details.
3. Enter the provider credential. Changing providers requires the new provider's credential.
4. Turn on **Enable this tenant provider override**.
5. Click **Save SMS settings**.
6. Under **Send a test through this tenant's provider**, enter a full E.164 number such as **+15551234567**, then click **Send test**.

When the override is off, the tenant uses the platform default provider. Clicking **Remove key** removes the tenant credential and turns off the override; it does not stop SMS supplied by the platform default. Add a credential and enable the override again before sending another tenant-provider test.

Integration connections can reach public **HTTPS** services only. External database connections need **SSL/TLS** and a certificate that matches the **TLS certificate host name** when the host is an IP address. BeaconHS blocks local, private, and reserved network addresses unless the platform operator has allowlisted that host. When sending to an external SQL table, enter its **Identity column** so a partial retry can remove completed inserts before trying again.

If a sync uses **Archive after safe full pulls**, BeaconHS applies it only after a complete full snapshot. An empty entity or failed record blocks archiving and marks the run partial. A page-limit warning means BeaconHS processed only part of the source, so it also skips archiving. Check the run details before trying again.

For employee departments, map **Department** to the department name from the source, not its numeric ID. If employees store a department ID, use a custom query that joins the source department list. You can also map **Department external ID** to detect a missing department name: the affected employee fails safely instead of losing their department. BeaconHS reuses matching departments and creates new department names as needed. Synced employees’ departments follow the source on each run, so correct them in NetSuite or your HR source. Department data scopes use these same assignments.

On a connection, **Run history** shows every attempt. Search by trigger, status, or error, or use **Status** and **Type** to separate live runs from previews. Use **Next** and **Prev** to move through older runs.

On a sync run, use the record-decision search and the **Action** and **Entity** filters to review created, updated, skipped, failed, or conflicting rows. Click a sortable heading when you need a different order.

## Activity

- **Audit log** — every change captured, with who did it and what changed. Search by entity type, summary, or the person who made the change. Filter by **Action**, **Entity**, or **Actor** — the actor list includes former members who still appear in the log.
- **Email log** and **SMS log** — every message the system sent.
- **Assistant log** — saved assistant usage by user, date, and response outcome. Conversation contents stay private.

## Modules

The **Modules** section shows one tile per module you can administer — like Incidents, Journals, or Equipment. Each opens that module's first available management page. Use the grouped list on the left to switch settings while keeping the page beside it. On a phone, use **Management page** above the content. This is where you rename categories, adjust module settings, and tidy data.

## Tips

- Cannot find a setting? Check the module's own **Manage** workspace first, then **Tenant settings**.
- Changes here affect everyone, and the **Audit log** records them. Make one change at a time and check the result.
- Guided tours have their own admin page — see [Configuring guided tours](/help/walkthroughs-admin).`,
  },
  {
    slug: 'walkthroughs-admin',
    title: 'Configuring guided tours',
    group: 'Administration',
    iconKey: 'sparkles',
    summary: 'Choose which guided tours run, which start automatically, and which roles see them.',
    keywords: [
      'walkthroughs',
      'guided tours',
      'onboarding',
      'tour',
      'tutorial',
      'preview',
      'new users',
    ],
    requiredPermission: 'admin.settings.manage',
    body: `Guided tours walk people through a screen step by step. This page controls which tours your team gets and when.

## What this is for

New hires learn faster when the app shows them around. Each tour highlights parts of a page in order, with a short note on each step. As an admin, you decide which tours are on, which ones start by themselves for new users, and which roles see each one.

## Where to find it

Open [Admin](/admin), then **Walkthroughs**. Or go straight to [Walkthroughs](/admin/walkthroughs). You need the settings-manage permission to open it.

## Turn a tour on or off

1. Open [Walkthroughs](/admin/walkthroughs). Every available tour is listed.
2. Use the enabled toggle on a tour to turn it on or off.
3. Tours that are off never appear for anyone.

## Start a tour automatically for new users

1. Find the tour in the list.
2. Turn on its auto-start option.
3. New users will get that tour on their own the first time they reach the matching page. Users can always dismiss a tour, and they will not be forced through it again.

Keep auto-start for the few tours that matter most on day one. Too many automatic tours gets annoying fast.

## Limit a tour to certain roles

1. Find the tour in the list.
2. Pick which roles should see it.
3. Only people currently acting under one of those roles will get the tour. Leave the roles open if everyone should see it.

This keeps admin-only tours away from field workers, and field tours away from office staff. If a person switches roles, their available tours follow the role they are now using.

## Preview a tour

1. Find the tour in the list.
2. Click **Preview**.
3. The tour runs exactly as your users will see it, step by step. Use this to check the wording and flow before turning a tour on.

## Tips

- After changing roles or auto-start, run **Preview** once to make sure the tour still makes sense for that audience.
- If a page changed a lot, preview its tour — a step that points at something that moved will confuse people more than no tour at all.`,
  },
  {
    slug: 'assistant-log',
    title: 'Assistant log',
    group: 'Administration',
    iconKey: 'sparkles',
    summary: 'See who has used the assistant and whether responses completed.',
    keywords: ['assistant', 'AI', 'usage', 'activity', 'questions', 'responses', 'failed'],
    requiredPermission: 'admin.audit.read',
    body: `The Assistant log shows saved assistant conversations in your workspace. It does not show private questions or answers. AI writing tools and the issue reporter are separate from the assistant and are not counted here.

## Find assistant usage

1. Open [Admin](/admin), then choose **Assistant log** under **Activity**.
2. Search by name or choose **User**. Use **From** and **To** to filter by the conversation's **Last used** date, in your account time zone.
3. Use **Response outcome** to find conversations with **Failed**, **Stopped**, or **Awaiting response** turns.

Each row is one conversation. **Questions** counts saved user messages. **Responses** counts saved assistant replies, including stopped or failed replies. **Failed** and **Stopped** count replies with those recorded outcomes. **Awaiting response** means there are more saved questions than replies; it can include a turn that was interrupted before a reply was saved.

The totals follow your current filters and include all matching pages. Use the page controls below the table to see more conversations. Deleted conversations are not included. Only administrators with audit-log access can open this log.`,
  },
]
