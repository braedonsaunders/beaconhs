// Manual articles: Knowledge & training + Equipment & PPE.
// Written for non-technical field workers. Labels in **bold** are the exact
// strings rendered by the pages under /training, /documents, /equipment, /ppe.

import type { ManualArticle } from '../types'
import { CSV_EXPORT_LIMIT_GUIDANCE } from './_shared'

export const KNOWLEDGE_ASSETS_ARTICLES: ManualArticle[] = [
  {
    slug: 'training',
    title: 'Training & certificates',
    group: 'Knowledge & training',
    iconKey: 'grad',
    summary: 'Take your assigned courses and keep track of your tickets and certificates.',
    keywords: [
      'training',
      'tickets',
      'certs',
      'certificates',
      'courses',
      'quiz',
      'classes',
      'orientation',
      'competency',
      'expiring',
      'wallet card',
      'print multiple cards',
      'bulk cards',
      'my training',
    ],
    body: `Training is where you take courses and where your tickets live.

## Manage this module

If **Manage** is available to your role:

1. Select **Manage** to open the first setting you can use.
2. Choose a page from the grouped list on the left. The page opens beside the list. On a phone, use **Management page** above the content.
3. Choose **Back to Training** to return to everyday work.

Under **Automations**, choose **Assessments** or **Classes**.

## Record actions

Training classes, certificates, skill tickets, and assessment attempts use **Actions** for their record-level commands. Open the menu for the available email, PDF, presentation, renewal, revocation, or certificate commands. Class **Delete** is last. Course lessons and quiz-answer controls stay in their own learning screens.

## What this is for

Your company assigns you courses — online lessons, quizzes, and classroom sessions. When you finish one, a training record is logged and a certificate is issued. This page also shows when your tickets expire, so nothing lapses on the job.

## Where to find it

Open **Training** in the left menu. You will see tabs for **Certificates**, **Courses**, **Classes**, and more. For your own stuff, the fastest path is [My Workspace](/my): tap the **Training** tile for your courses and records, or the **Wallet** tile for your credential cards.

## Take an assigned course

1. Go to [My training](/my/training) and open the **Courses** tab.
2. Find your course. The button on the card says **Start**, **Continue**, or **Review** if you already finished it.
3. Tap the button, then tap **Start course** to begin. If the training is due again, tap **Renew course**. Your earlier certificate stays in your records while course progress starts over for the new period.
4. Work through the lessons in order. The sidebar shows your progress and which lessons are done.
5. At the end of each lesson, tap the button at the bottom — **Mark complete**, **Start quiz**, or **Mark attended**, depending on the lesson type. If the lesson has a minimum time, wait for the time shown before you tap **Mark complete**.
6. When every required lesson is done, you will see **Course complete**. Tap **Download certificate** to save a copy.

## Certificate people and course choices

The certificate **Person / employee** picker searches active people by name, employee number, email, or job title. Inactive, terminated, and deleted people are not offered for a new certificate, skill assignment, class roster, or assessment. Search courses by name or code. If more matches exist, add more detail. Existing certificates keep their original person and course labels even if they were later removed.

## Check your certificates and expiry dates

1. Open **Training** in the left menu. It lands on the **Certificates** tab.
2. Each row shows the **Course**, when it was **Completed**, and when it **Expires**.
3. Expired tickets show a red **Expired** badge. If you were retrained, the old certificate shows **Superseded** instead — only your newest certificate per course counts.
4. Open a certificate. On the desktop table, select **View**. Then open **Cards & certificates**.
5. Choose **Open PDF** for the full-size certificate or wallet card you need. Print or save it from your browser's PDF viewer.
6. In [My training](/my/training), the **Expiring (90d)** tab lists everything coming due, with a **Days left** count for each one.

## Print wallet cards for several people (managers)

1. Open **Training** → **Certificates**.
2. Search or filter the list, then select the checkbox beside each record you need. You can also select every visible row.
3. In the action bar, choose **Print wallet cards** and tap **Print**.
4. BeaconHS downloads one print-ready PDF with the front and back of every available card. Open that file and print the full run together.

A print run from the certificates list can contain up to 50 records. Revoked, inaccessible, or missing wallet-card outputs are skipped, and the action bar tells you how many cards were prepared and skipped.

To filter first, then print, open **Reports → Training — Wallet cards**. Add people, groups, courses, or coverage filters, click **Apply and run**, then **PDF**. That path prints CR80 card fronts (up to 200) from the matching latest certificates.

## Look up a course

1. Open **Training**, then tap the **Courses** tab.
2. Tap a course name to see its delivery type, validity, duration, description, and list of lessons.
3. If you can take the course yourself, tap **Start**, **Continue**, or **Review** at the top. Otherwise the page tells you how the training is arranged.

If you manage courses, the same page opens the course builder instead.

## See your classes

1. Open **Training**, then tap the **Classes** tab.
2. Search by class, course, code, or location. Filter by **Upcoming**, **Past**, or **All**. When customer tracking is enabled, you can also filter by **Customer**.
3. Each class shows the date, course, location, and a status: **Scheduled**, **Awaiting completion**, **Completed**, or **Cancelled**. When customer tracking is enabled, the customer appears as its own column.

When a manager marks a class complete, timesheet exports credit only the people marked **Attended**, plus the class instructor when they are an employee in BeaconHS. People marked absent are never credited. If an export to another system fails, the completed class shows a warning with the error. An admin can fix the connection and click **Re-send** on the class or under **Admin → Integrations**.

If your company connected class schedules to another system (an admin sets this up under **Admin → Integrations**), BeaconHS sends it the full class schedule when the roster, dates, class days, hours, course, or instructor changes. The linked instructor is sent separately from the roster so the other system can book their time. Cancelling or deleting a class tells it to remove the bookings. If the other system skips a booking, the class shows the reason. For **Not booked: no employee ID**, check the person's employee ID.

## Carry your tickets with you

1. Go to [My Workspace](/my) and tap **Wallet**.
2. Each certificate is a card. Tap a card to flip it and see the details.
3. You can download a print-ready pass for any card.

## Class emails and optional reminders (managers)

Creating or editing a class does not send an initial email. A manager sends it when the class is confirmed and its roster is ready.

1. Open the Manage workspace at [Training manage](/training/manage) and tap **Automations** → **Classes**.
2. For the initial email, choose **A manager clicks Email class**. For an optional reminder, choose **A class reminder is due**. Cancellation and completion notices can still use a status change to **Cancelled** or **Completed**.
3. Connect actions like **Send email** or **Notify role**. To email everyone on the roster, set the recipient to the **Attendee emails** field.
4. Turn the flow on.

Class automation starter templates use the manual **Email class** trigger. Starters with actions or fields that the module cannot use are hidden.

On the class, check the details and roster, then choose **Actions → Email class** and confirm. **Class email queued.** means the email is waiting for delivery; it is not a delivery receipt. Check **Admin → Email log** for delivery results.

Class emails go to each person on their own, so attendees never see each other's email addresses. If your workspace edited its class email template to list attendee email addresses in the message itself, an admin can remove that column under **Admin → Email templates**.

## See a class's activity, emails, and exports

1. Open the class and tap **Activity**.
2. **Activity** shows who changed what, and when. Search it or filter by **Action**.
3. **Emails** lists every email sent about this class: the subject, who it went to, whether it was sent, and any error. Tap a subject to open it in **Admin → Email log**. Everyone who can open the class sees recipient names. Only people who manage classes, or who can open the email log, see the email addresses.
4. **Integration deliveries** shows exports of this class to other systems. If one failed, read the error. An admin can fix the connection and tap **Re-send**.

To send one reminder, choose **Automatic reminder email** on **Details**: **1 day before class**, **2 days before class**, or **1 week before class**. It starts **Off**. A reminder only runs after a manager queues the initial email, while the class is still upcoming and has an active roster. Cancelled and completed classes receive no reminder.

## Design certificates and wallet cards (managers)

1. Open [Training manage](/training/manage), then choose **Card studio**.
2. Open an existing design, or choose a size under **Add a design**. Card studio supports up to 24 designs.
3. Use **Insert**, **Layers**, **Style**, and **Print** to build the layout. One artboard can hold up to 240 elements.
   To show record details, insert a data field such as **Credential name**, **Credential code**, or **Record details**. **Record details** prints the **Details** text on that person's training record; it stays blank when the record has none and on skill-ticket cards.
4. Choose **Preview PDF** to check the current design with sample data.
5. Choose **Save designs**. BeaconHS checks names, colours, dimensions, fields, links, and design size before saving. If it finds a problem, it shows the exact design, artboard, or element to fix and leaves the saved designs unchanged.

For a CR80 design, open **Print** and choose **cardPresso Web Print Server**, **Zebra Browser Print**, **Evolis SDK**, or **HID FARGO SDK**. A tenant administrator connects that provider under **Admin → Direct printing**. Each issued wallet card then shows the matching direct-print button beside **Open PDF**. BeaconHS renders the saved front and back at 300 DPI, sends them only to that workspace's configured provider, confirms the accepted job, and records it in the audit log. cardPresso requires a .card file with the configured full-card front and back image items. Zebra, Evolis, and HID FARGO use the workspace's secured HTTPS print bridge.

Course completions use their configured card designs. Skill types generate only the designs selected on that type; no selection means no generated card or certificate. Uploaded skill credentials remain available through **View**. Only current **Complete** skill tickets with a selected wallet design appear in **My Workspace → Wallet**.

## Review skill authorities and holders (managers)

Open **Training** → **Skill types**. Tap **Add skill type** to open the drawer, enter its name and authority, then tap **Create** to open the new record. From an authority’s **Skill types** tab, **Add skill type** opens the same drawer with that authority selected. Managers can edit its name, code, validity and description, turn **Active** off, or **Delete** it. Move active compliance obligations before retiring a type. Existing ticket history is retained.

Open a skill type’s **Files** tab to store reference documents on the type itself. Tap **Upload file**, choose a file kind, upload a file and tap **Save file**. Search by label or filename, filter by kind, or open a file to view or download it. **Remove** detaches a file from this type. These files are separate from each employee’s certificate or skill evidence.

On the type, select which **Cards and certificates to generate**. Set **View opens** to **Uploaded credential** to make the main Skills list open the attached PDF or image. Choose **Generated credential** to open a selected design instead. Use **Use as credential** on a ticket's Files tab to choose the uploaded file.

**Holders** shows one current ticket per employee and puts valid qualifications first. Search, filter, and use **Next** or **Prev** to move through all results. **People → Skills** follows the same rule: an older expired ticket is hidden when a replacement exists. Select the title or **View** there to open the employee's skill record.

Define **Additional fields** once on the authority or skill type. Blank definitions become ready-to-fill inputs on each employee's ticket. A filled type value is fixed for that type, such as a licence class or qualification process. Employees' saved answers stay on their own records. There is no **Add field** button on an employee's skill record.

On each ticket, **Person** and **Skill / certification** share one row. Select **Status**: **Complete**, **Expired**, **Tested**, **Recommended**, or **Failed**. **Draft** is for unfinished entries. Only **Complete** tickets count as qualifications; their expiry determines whether they are valid, expiring or expired. **Files** shows PDF and image previews. Search and paginate to find an attachment; training certificates use the same previews.

In **Insights**, open **Training — Skills Matrix** for employee-by-skill coverage. **Reports → Skills — Missing** shows required skills that are missing, expired or expiring. Skill reports use one current ticket per employee and skill, and do not mix course certificates into skill obligations. Green means valid, orange means expiring, red means missing or expired. Group by skill, employee, department or people group.

Skill reports offer your tenant’s **Additional fields** as columns, filters and grouping choices. Fixed values come from the skill type. Employee inputs come from each ticket. Type definitions take precedence over authority definitions with the same name. Fields from other tenants are never offered.

A saved tenant report can include its own headings, qualification key, company code and signature line. Company name and address come from your tenant settings. A company code stored as a fixed **Additional field** can be edited on the skill type. Preview, PDF and scheduled deliveries use the same saved report content.

When you edit a worker's held skill, **Person** and **Skill / certification** search the complete active tenant directory and skill catalogue. The currently saved value stays visible while you review an older record, even if that value is no longer active. If the picker says more results exist, add more of the name, employee number, code, or authority to the search.

On **Certificates**, **People: Active only** shows certificates for active employees only. Choose **Include inactive** to see former employees’ certificates. The row counts follow this choice. On **Skills** and **Assessments**, the person filter also starts on **People: Active only**. Changing this choice clears the selected person. Saved records keep their history.

On **Assessments**, search by person, assessment, or course. The person, assessment type, course, status, and date controls narrow the same list; no filter option is hidden after the first few values. Select an assessment title or use **Continue**, **Review**, or **View** to open the record. Completed and cancelled assessments open read-only. Historical imported assessments show their recorded dates without inventing an attempt duration that the old system did not preserve.

To start one, click **New assessment**. In the flyout, choose the person, then choose an active assessment type. BeaconHS creates the assessment and immediately opens the same record page used to answer, submit, review, or cancel it.

## Answer an assessment

1. Read each question and any help text below it.
2. For a single-choice question, select one answer.
3. For a multiple-choice question, select every answer that applies.
4. For a free-text question, type your answer in the box.
5. Answer every required question, then choose **Submit for grading**. A completion-only assessment instead shows **Complete assessment**.
6. A graded assessment with a free-text answer shows **Awaiting review**. Your answers are locked while training staff award the points. Other graded assessments show the score and pass or fail result immediately.
7. A completion-only assessment shows **Completed**. It records your answers without inventing a score or pass mark.

Your answers save as you go, to this device first, so you can answer with no signal and come back later. **Submit for grading** and **Complete assessment** need signal. BeaconHS sends your saved answers first, then grades them.

Use **Actions → Print / PDF** in the assessment header for a paper copy in the same question order as the page, including every answer choice and your selected answer. Results use a green check for correct answers and a red cross for incorrect answers. Training staff can also see the correct answer after submission. A passed assessment also offers **Certificate**.

## Manage an assessment attempt

1. Open an attempt and select **Actions**. Choose **Cancel attempt** to stop an unfinished assessment. Training staff can use **Void assessment** to invalidate a submitted result.
2. Training staff can choose **Reopen for edits** to unlock answers and clear the result. Confirm before proceeding. Voiding or reopening a submitted assessment revokes any training record and certificate issued by that attempt.
3. Choose **Delete assessment** to remove the attempt from the regular list and revoke credentials issued by the attempt. To find it again, filter **Assessments** by **Deleted**. Open it and choose **Actions → Restore assessment** to return it to history. Revoked credentials stay revoked.
4. A quiz used as evidence for a completed course lesson stays locked to protect that course's completion history.

${CSV_EXPORT_LIMIT_GUIDANCE}

## Tips

- The **Assigned** tab in [My training](/my/training) reads the same requirements as **My compliance**. It shows courses, assessments, and certificate requirements you still owe, including **Booked** classes. Choose **Open** to continue an item. **Open** appears for self-paced and online courses, quizzes, and courses you are enrolled in. Classroom and on-the-job courses that your trainer books show **Your trainer books this** instead, and external certificate courses show **Give your certificate to your trainer**. A passed quiz of the same type counts within the requirement’s completion window even when taken outside the assignment. **Rolling 12 months** follows each person’s completion date. A booking is a remediation plan and does not count as a completed certificate. Anything marked overdue needs attention first.
- The **Training compliance** dashboard card counts these same training and certification requirements. It does not count the number of certificates in your history.
- Lessons marked **opt** are optional. Everything else must be completed.`,
  },
  {
    slug: 'training-record-administration',
    title: 'Verify online training and manage records',
    group: 'Knowledge & training',
    iconKey: 'grad',
    summary: 'Verify external online courses, attach evidence, and build native assessments.',
    keywords: [
      'online completion',
      'provider verification',
      'training attachment',
      'assessment editor',
      'drag questions',
    ],
    requiredPermission: 'training.course.manage',
    body: `Training managers verify externally hosted online courses before BeaconHS issues a record. They can also keep source evidence with records and build native assessments in the same visual editor used for inspections.

## Record actions

On a course certificate or skill ticket, choose **Actions → Renew** to start a renewal or **Actions → Revoke** to withdraw an invalid record. Revocation stays in the separated final section and asks for confirmation.

Open **Activity** on a record to see its full change history. Search it, filter by **Action**, and use the page controls to reach older changes.

## Verify an online course

1. The learner opens the **Online** course, follows the provider link, and chooses **Submit for verification** after finishing the provider requirements.
2. BeaconHS shows **Completion submitted** to the learner. No training record or certificate is issued yet.
3. Open the course under **Training → Courses**, then choose **Completions**.
4. Confirm the learner's result in the external provider system.
5. Add an optional verification note and choose **Complete course**. Confirm the message.
6. BeaconHS records who verified the completion, issues the training record and certificate, and refreshes compliance.

Only **Self-paced** courses completed inside BeaconHS issue automatically. Their required lessons, quizzes, and other completion rules are checked directly by BeaconHS.

## Attach evidence to a training record

1. Open **Training → Certificates** and select the record.
2. Choose **Attachments**, then **Add attachment**.
3. Choose the evidence type, add a useful label, and upload the file.
4. Choose **Add attachment** again to link it to the record.
5. Use the trash button to remove an incorrect attachment association. This does not revoke or change the training record.

## Build a training assessment type

1. Open **Training → Assessment types** and select a type.
2. Use **Build** and choose **Add question**.
3. Set the answer type, points, help text, and whether the question is required.
4. For **Single choice** or **Multi choice**, enter each choice in its own row. Choose **Add choice** when you need another row, then use the circle or boxes to mark the correct answer or answers.
5. Drag questions by their grip to reorder them. The arrow buttons are the keyboard-friendly alternative.
6. Use **Settings** for the name, pass mark, linked course, learner messages, grading, and active state.
   - Turn on **Graded** to calculate points, a score, and pass or fail. The pass mark applies only in this mode.
   - Turn off **Graded** to make the assessment completion-only. Answers are recorded, and completing it can still issue the linked course record.
7. Use **Activity** to review changes to the assessment type.
8. Select **PDF** in the header to print a blank copy for handwriting. It includes the saved questions and choices in their current order, with space for answers, name, date, and signature. Correct answers are not printed. Add at least one question before printing.

An assessment needs at least one question before anyone can start it.

To remove a type, open **Settings**, choose **Delete type**, and confirm. A successful deletion returns you to the assessment types list. A type still used by a compliance requirement must be removed from that requirement first.

## Review free-text assessment answers

1. Open **Training → Assessments**.
2. Choose the **Awaiting review** status filter.
3. Open an assessment. The learner's answers are locked and cannot be changed.
4. Under **Manual review**, enter whole-number **Points awarded** for every submitted free-text answer. Add **Review notes** when the learner needs feedback.
5. Choose **Complete review**. BeaconHS calculates the final score and pass or fail result, issues any earned linked-course record, and refreshes compliance.

## Working without signal

Certificates, skill tickets (including additional fields), skill types, classes, and authority account numbers save to this device first and send when signal comes back. The badge at the top shows **Saved on device**, **Offline · saved on device**, or **Synced**. A class's **Starts** and **Ends** save together; an end before the start shows a note right away.

You need signal to start, renew, or revoke a record, attach files, add attendees, email a class, complete, cancel, reopen, or delete a class, and add or remove additional fields. Without signal, BeaconHS says **You need signal for this step. Your answers are saved on this device.**`,
  },
  {
    slug: 'training-courses',
    title: 'Building training courses',
    group: 'Knowledge & training',
    iconKey: 'grad',
    summary: 'Create courses, pick the right delivery type, and build the content workers take.',
    keywords: [
      'course builder',
      'new course',
      'delivery type',
      'self-paced',
      'classroom',
      'online course',
      'on-the-job',
      'external certificate',
      'lessons',
      'modules',
      'enroll',
      'evaluations',
    ],
    requiredPermission: 'training.course.manage',
    body: `Courses are built right on the course page — the same page that shows the course's records, classes, and files.

## Record actions

On a class record, open **Actions** for **Email class**, **Print / PDF**, presentation, cancellation, or reopening. **Delete** is last when deletion is allowed.

## Create a course

1. Open **Training** in the left menu, then **Courses**.
2. Tap **New course**. A draft opens immediately — there is no form to fill in first.
3. On the **Overview** tab, set the **Name**, **Code**, **Course type**, and **Delivery type**, then tap **Save settings**.

**Course type** is your reporting category, such as Orientation or Safety. **Delivery type** controls how people take and complete the course. Reports can filter on either field.

## Delete a course

1. Open the course.
2. In the course header, open **Actions** and choose **Delete course**, then confirm.

The course leaves the course list, pickers, and learner views. Everyone's completion records and certificates for it stay. BeaconHS will not delete a course while a compliance requirement still requires it, or while classes for it are still scheduled — turn off or change that requirement, and cancel or finish those classes first.

## Pick the delivery type

The delivery type decides what the course page shows and how workers complete the course:

- **Self-paced** — workers take the course themselves from [My training](/my/training). Build lessons, quizzes, and practicals; finishing every required lesson issues a training record and certificate automatically.
- **Classroom** — instructor-led. Schedule classes on the **Classes** tab. You can still build slides and handouts for instructors to present.
- **Online** — an outside website runs the course. Set the **Course URL** and **Instructions** in Overview. Workers submit completion after using the provider. Training staff verify the provider result under **Completions**, then issue the record and certificate with **Complete course**.
- **On-the-job** — hands-on training. Build **Practical test** lessons, then sign workers off under **Evaluations**.
- **External certificate** — training earned outside the company, like First Aid from a provider. There is nothing to build or take in the app — record each person's certificate with **Add record** on the course page, or on the **Certificates** tab.

Online and external certificate courses do not show the content builder — their course page shows the link or the record shortcuts instead.

## Build the content

1. Open the course and tap the **Build** tab.
2. Drag an element onto a module: **Text lesson**, **Slideshow**, **Video**, **Quiz**, **Practical test**, **In-person session**, **File / handout**, or **Embedded page**. You can also just tap an element to add it.
3. Tap a lesson to edit it. Changes save automatically, one update at a time. Wait for **Saved** before you leave. If you see **Not saved — retry**, tap it and keep the lesson open until the save succeeds. **Done**, course links, and **Play** wait for pending lesson changes before they close or navigate.
4. Drag modules or lessons to change their order. If the course header shows **Order not saved — retry**, tap it before you leave.
5. Use **Preview as learner** to see the course as a worker sees it. **Play** presents the whole course full-screen.

Use the **Completion** menu to decide how a lesson is finished. For **Minimum time**, enter **Minimum time (min)**. The timer starts when the worker opens the lesson, and BeaconHS will not mark it complete early.

**Embedded page** and **Video URL** lessons accept credential-free HTTPS links to external public sites. Links cannot point back to BeaconHS or the document editor. YouTube and Vimeo links are converted to their official players. Other embedded pages run without forms, pop-ups, or top-window navigation; some providers still refuse to be embedded. Use **Preview as learner** and choose an uploaded file when a provider does not work in the frame.

## Reuse material from the Content Library

Open **Training → Content Library** to create material that can be reused in more than one course. Open a text item, write and format it with the rich-text toolbar, then tap **Save content**. In a course lesson, choose that library item under **Reuse library item**.

The **Reuse library item**, **Assessment**, and **Scheduled class** fields search the full tenant catalogue as you type. On the course rail, **Records**, **Classes**, and **Files** each have their own search, relevant filters, order, and **Next** / **Prev** controls. These controls cover the complete history even when a course has years of records.

## Run a classroom (present the content)

For instructor-led courses, BeaconHS is the screen you run the class from. Build the deck, quizzes, and practical once on the course, then present it to the room.

1. Open the class from **Training → Classes** (or schedule a new one).
2. Tap **Present content** in the top corner. The course opens full-screen, ready to project.
3. Move through it with the arrow keys, the on-screen arrows, or by clicking the left/right edges. Slideshows advance one slide at a time, then flow straight into the next element.
4. When you reach a **Quiz**, the screen shows an assessment title card — the question count and pass mark, with instructions for learners to complete it on their own device. It does not show the answers to the room. Tap **Show questions** if you want to review them together afterwards.
5. A **Practical exam** shows the brief and the sign-off criteria so you can run and mark it.
6. Press **Esc** or tap the **✕** to return to the class.

Presenting never changes anyone's records. When the class is done, issue records on the **Completion** tab (below).

## Schedule and complete a class

1. Open **Training → Classes** and select **Schedule new class**.
2. On **Details**, choose the course, times, instructor, and maximum attendance. Enter **Days** (weekdays only) and **Credited hours per day** (paid hours, defaulting to 8). The day count is prefilled from the weekday dates between the start and end. Type an address or room such as North Conference Room in **Class location**. This is a free-text field.
   - **Starts** and **Ends** save together. Enter both times. If End is not after Start, the page explains what to fix and keeps your edits until the range is valid.
   - When an administrator turns on **Track the customer for each class** under **Admin → Settings**, choose the **Customer** the class was delivered for. Customer is optional and separate from the free-text class location.
3. Open **Roster**. Search the existing roster or use **Add a person to the roster…** to search active workers by name, employee number, job title, or email. If the picker says more results exist, add more detail to the search. Select the worker and choose **Add**.
4. Open **Completion** after the class. Search the roster and review attendance, grade, and pass state for every person on the current page. Type an optional one-line note in **Comments** for anyone who needs it, such as arriving late.
5. Choose **Save this page** before moving to another page. The reviewed count shows how many people remain.
6. When everyone is reviewed, choose **Mark class complete**. BeaconHS locks the class and issues a training record for each person marked as passed.
7. Open **Activity** any time to see who changed the class, every email sent about it, and whether exports to other systems arrived.

A person marked as a no-show cannot pass. A cancelled class is read-only; choose **Reopen class** before changing details, the roster, or completion decisions. A completed class stays locked so its issued records cannot drift.

Use **Actions → Print / PDF** in the class header for a paper session sheet. Times match the timezone used on the class page. The sheet includes the entered **Class location** and, when present, the **Customer**. It omits the course description. It lists everyone on the roster with a blank **Signature** box beside each name, so the printout doubles as the attendance sheet you pass around on the day. An administrator can widen or remove that column under **Admin** → **PDF templates**.

Once the details and roster are confirmed, choose **Actions → Email class** and confirm. Initial emails are always manual. You can opt into **Automatic reminder email** on **Details** after configuring a reminder flow. Class emails use the class times, location, and customer when present, and omit the course-description block containing qualified-instructor information. The default **Training class booking** email includes an **Attendees** table with each booked person’s name and email. Cancelled registrations are excluded. An administrator can edit the layout and table under **Admin → Email templates → Training class booking**. New workspaces receive this template and its manual email flow automatically.

In **Reports → Training — Missing**, anyone booked into a class appears as **Booked** — while the class is upcoming, while it is running, and for up to 7 days after it ends until it is marked complete — even without an earlier certificate or compliance assignment. **Booked** takes priority over **Expiring**, **Expired**, and **Missing**. A booking is a plan to train; it does not count as a completed qualification. Cancelled or completed classes do not count as bookings.

## The class calendar

Open **Classes**, then **Calendar**, for the month view. A class that runs over several days appears on **every weekday** it runs, marked with the day number — a three-day course shows as **(1/3)**, **(2/3)**, **(3/3)** — so the week does not look free when it is not. Each entry shows its start time, location, trainer, and how many people are booked. When customer tracking is enabled, it also shows the customer. Select an entry to open the class. A class that started last month still appears on the days it runs into this one.

## Enroll learners for sign-off

Classroom and on-the-job courses are not self-started — workers see them in [My training](/my/training) only once you enroll them.

1. Open the course and tap **Evaluations**.
2. Pick a person under **Enroll a learner…** and tap **Enroll**.
3. The learner appears in the sign-off grid. Tap a cell to evaluate them against the practical's criteria, with a signature.

Only an **In progress** enrollment can be evaluated. Finished, expired, or withdrawn enrollments stay available for review, but their sign-offs are read-only.

## Tips

- A self-paced course only appears in workers' course lists once it has at least one module of content.
- Pick which certificate designs a course issues under **Credential designs** in Overview.
- Slideshow lessons can import PowerPoint files — see [Course slideshows & PowerPoint](/help/training-slideshows).

When signing as yourself, your Account signature-reuse setting can offer **Use my saved signature** or fill your empty pad. Review it and finish the usual signing action. When collecting a signature from another person, ask that person to sign; your saved signature is not offered for their slot.`,
  },
  {
    slug: 'training-slideshows',
    title: 'Course slideshows & PowerPoint',
    group: 'Knowledge & training',
    iconKey: 'grad',
    summary: 'Build slideshow lessons, or import a PowerPoint and keep editing it in the browser.',
    keywords: [
      'powerpoint',
      'pptx',
      'slides',
      'slideshow',
      'deck',
      'import',
      'presentation',
      'course builder',
      'lesson',
      'collabora',
    ],
    requiredPermission: 'training.course.manage',
    body: `Every slideshow is a real PowerPoint file. Import a deck you already have, or start a blank one. BeaconHS opens that same .pptx in PowerPoint-compatible editing and presentation modes. It does not turn the deck into PDFs or slide images.

## Where to find it

Open **Training** in the left menu, then **Courses**. Open a course, add or open a lesson, and set its type to **Slideshow**. Reusable decks live in the **Content Library** the same way.

## Start a deck

1. Open a slideshow lesson. A new deck offers two choices.
2. **Import PowerPoint** — drop in a .pptx file that is 1 GiB (1,024 MiB) or smaller. It becomes the deck's working copy, with speaker notes carried over.
3. **Start blank** — creates a new empty PowerPoint deck.
4. The PowerPoint editor opens the file directly. There is no conversion wait.

## Edit the deck

1. Open the slideshow lesson. The PowerPoint editor opens right in the page, with the file name in the toolbar.
2. Make your changes — text, slides, images, layouts, anything. Changes save automatically.
3. Authors, instructors, and learners all open the saved .pptx directly.

If the page says PowerPoint editing or playback is unavailable, ask your administrator to restore the Collabora server. There is no image or PDF playback fallback.

If the page says the workspace is unavailable, a platform administrator must restore the workspace before the editor can open or save the file.

The editor is also blocked while an administrator is using **View as user**. Exit that session and open the deck as yourself.

## Download the PowerPoint

Click **Download** in the deck toolbar to save the current file, including every edit made in the browser.

## Replace the file

Click **Replace** and drop in a different .pptx. It immediately becomes the deck's working copy.

## Present the deck

Tap **Present** in the slideshow editor, **Play** in the course, or **Present content** on a class. Self-paced learners get the same PowerPoint playback in their lesson. Animations, builds, transitions, timings, links, audio, and video run inside the PowerPoint engine.

Use PowerPoint's own controls inside the presentation to move through the deck. In course or class presentation mode, use the BeaconHS controls below the presentation to move to the next course element.

## Tips

- Keep one person editing a deck at a time. The editor supports more, but training content rarely needs two authors at once.
- Large decks can take longer to open because the PowerPoint engine loads the original file.
- Keep embedded media available to the browser and test it before the class.
- Use **Present** to rehearse the same playback learners and instructors receive.`,
  },
  {
    slug: 'documents',
    title: 'Documents & policies',
    group: 'Knowledge & training',
    iconKey: 'book',
    summary:
      'Find and read safe work practices, procedures, and policies, and sign off when asked.',
    keywords: [
      'documents',
      'policies',
      'procedures',
      'safe work practice',
      'SWP',
      'SOP',
      'SDS',
      'manuals',
      'acknowledge',
      'sign off',
      'read and sign',
      'document books',
    ],
    body: `Documents holds your company's safe work practices, procedures, policies, and manuals.

## Manage this module

If **Manage** is available to your role:

1. Select **Manage** to open the first setting you can use.
2. Choose a page from the grouped list on the left. The page opens beside the list. On a phone, use **Management page** above the content.
3. Choose **Back to Documents** to return to everyday work.

Under **Automations**, choose **Sign-offs** or **Management reviews**.

## What this is for

Instead of paper binders, every published document lives in one place. You can search it, read it on your phone, and sign off when the company needs proof you read something.

## Where to find it

Open **Documents** in the left menu. You will see cards for every published document. Only published documents show up — drafts stay hidden until they are ready.

## Find and read a document

1. Open [Documents](/documents).
2. Type a word in the search box — it says **Search title or description**. Document keys also match, even when not displayed. You can also filter by **Category** or **Type**. For managers, the list starts on **Active** — draft, published, and under-review documents together, without archived ones. Choose **Archived** to see retired documents, or **All** to see everything. The top-bar search uses this same filter.
3. Tap **Read document** on the document you want.
4. The published PDF opens full screen. Tap **Download** to save a copy, or **New tab** to open it for printing.
5. Scroll inside the PDF to read each page. The page counter follows the page taking up most of the view.

## Acknowledge a document

Some documents need your sign-off. This is the digital version of signing the sheet at a toolbox talk.

1. Open the document from [Documents](/documents) or from [Compliance](/compliance).
2. Read the PDF first. The bar at the bottom reminds you: by acknowledging you confirm you have read and understood it.
3. Tap **Signature (optional)** if you want to add a handwritten signature, then tap **Acknowledge**.
4. You will see **You've acknowledged this** with the date and time it was recorded. Done — no paper needed.

Your company can require another acknowledgment on a recurring cadence, such as yearly. When the next period begins, **Acknowledge** becomes available again, even if the document has not changed. Your earlier signature stays in the acknowledgment history.

You only see your own sign-off on this page. Other people's signatures stay with the people who manage documents.

If a supervisor is running a group sign-off at a toolbox talk, they will pass you the tablet to sign your name on their screen instead.

## Give the same talk again

Supervisors with **Facilitate document sign-offs** permission can run a new talk without editing the document.

1. Open the document to read it.
2. Select **Start safety talk / group sign-off**, even if you have already acknowledged it.
3. Add yourself and each attendee. Each person draws their own signature.
4. Select **Complete session** when everyone has signed.

After completion, the saved session stays open. Use **Print / PDF** to save its register, or bookmark its address to return later.

Open **Workspace → History** and filter **Kind** to **Document acknowledgment** to find your saved reading and safety-talk attendance. Search by document. Voluntary reading is recorded even when no requirement was assigned.

Every talk has its own dated session. Earlier signatures stay in the history. A person can sign again at another talk, but only once in the same session. An individual acknowledgment records that you read the document; it does not add you to a new talk's attendance sheet.

For a facilitator-led session, each signature saves immediately. After the last person signs, the facilitator selects the site or project and taps **Complete session**. Completion locks the roster and runs the configured sign-off automations once. **Print / PDF** in the header saves the acknowledgement register — who was asked, who signed, and when.

Acknowledgment requests can also show up in your notifications. Follow the link, read, and tap **Acknowledge**.

## Document books

A book bundles related documents into one big PDF — for example, a full safety manual.

1. Go to [Document books](/documents/books).
2. Search or browse the cards. Each card shows how many documents are inside.
3. Tap **View PDF** to read the whole book.

Published books are fixed to the exact document versions approved when the book was published. A newer document version does not change an already published book.

### Building a book

While a book is a **draft**, open it to build what is inside. The **Build** panel on the left holds the three things you can add; the book itself fills the rest of the screen.

1. Tap **Add documents**. Search for a published document and pick it. Keep picking to stage several, then tap **Add** once.
2. Tap **Add chapter** to open a major part of the manual, or **Add section** to group documents inside a chapter. Each one drops in at the bottom with a placeholder name — type over it to rename, then press Enter.
3. Drag the grip handle on any row to move it. Drag a chapter and everything inside it moves too.
4. Use the up and down arrows to move a row one step — this is how you move a document from one chapter into another.
5. Tap the bin to remove a row. Removing a chapter or section removes only the heading; the documents under it stay in the book.
6. Tap **Publish book** when the contents are right. Published books are locked — tap **Unpublish** to edit again.

Chapters and sections print as their own divider page and group the contents list, so a long manual is easy to navigate.

### Choosing the cover

Open the **Cover** panel on the left. Every book picks its own cover, so a safety manual and a talks compendium can look different.

1. Pick a design in **Cover design** and tap **Save cover**. Leaving it on **Default cover** uses your workspace's seeded **Document Book Cover (PDF)** template.
2. To customize the default cover or create another design, tap **Open the PDF template designer** (or open **Admin → PDF templates**), edit **Document Book Cover (PDF)** or add a template for **Document book (cover)**, and arrange fields like **Book title**, **Company name**, and your company logo.

### Choosing how a book prints

Open the **Print** panel on the left:

- **Paper size**, **Orientation**, and **Page margin** control the sheet. Pages go in whole, so the margin is added on top of the one each document was written with; raising it also shrinks the content.
- **Control block on its own page** is off by default: the block sits on top of each document's first page. Word documents make room when the book renders. Uploaded PDFs fit below the block. No extra sheets are used. Turn it on to give each block a full sheet of its own — that costs one page per document.
- The remaining switches turn the cover, contents, page breaks and footer on or off. Each one says what it does to the PDF.

### What a book PDF contains

- A **title page** with your company logo, or your own design — see the **Cover** panel.
- A **contents** list with real page numbers, grouped by chapter and section.
- A control block at the top of each document showing its category, issue and revision dates, approver and version.
- **UNCONTROLLED WHEN PRINTED**, a page number, and your company name on every page.

Tap **Render PDF** to build it. Large books take a few seconds.

${CSV_EXPORT_LIMIT_GUIDANCE}

## Tips

- If you cannot find a document, check your spelling, then try a shorter search word.
- Need training instead of a document? See [Training & certificates](/help/training).

When signing as yourself, your Account signature-reuse setting can offer **Use my saved signature** or fill your empty pad. Review it and finish the usual signing action. When collecting a signature from another person, ask that person to sign; your saved signature is not offered for their slot.

On a phone, use **Zoom in** or pinch with two fingers to enlarge a PDF, then drag to read it. Choose **Fit width** to reset the size. Choose **Full screen** for more reading space and **Exit full screen** to return. Turning the phone resizes the reading area. You do not need to download the file to enlarge it.`,
  },
  {
    slug: 'documents-authoring',
    title: 'Writing documents',
    group: 'Knowledge & training',
    iconKey: 'book',
    summary: 'Write documents in a full Word editor, publish numbered versions, keep history.',
    keywords: [
      'write document',
      'word',
      'docx',
      'publish',
      'version',
      'track changes',
      'draft',
      'author',
      'edit document',
      'ai',
      'assistant',
    ],
    requiredPermission: 'documents.manage',
    body: `Documents are Word files. You write them in a full Word editor right inside BeaconHS, and readers always see a numbered, published PDF that looks identical on every device and on paper.

## Start a document

1. Open [Documents](/documents) and click **New document** — a draft opens right away.
2. On the **Write** tab, pick **Import Word file** (drop in a .docx) or **Start blank**. Set the title and details in the panel on the left.
3. The file becomes the working draft. The editor saves as you work, and publishing performs one final confirmed save before it creates the version.

The **Key** is the document's short identifier. It can be up to 120 characters and must be unique among live documents. The save badge changes to **Not saved — retry** and shows the reason if any detail cannot be saved. Tap it to retry; your edits stay in the fields.

Imported Word files must be .docx files and 100 MB or smaller.

## Edit the draft

1. While a document is **Draft** or **Under review**, open its **Write** tab. The Word editor opens in Editing mode with its ribbon visible. Use the Editing dropdown at the top right to switch to Viewing mode when you only want to read. The loading screen clears when the editor is ready to show its own progress. Publishing still waits until the document has finished loading and saving.
2. When a document is **Published** or **Archived**, opening it lands on the **PDF** tab showing the latest published PDF. Switching to **Write** opens that published Word snapshot read-only (**Read-only · click Unpublish to edit**), and **AI**, **Replace**, and **Publish** stay hidden until you click **Unpublish**.
3. Page size, headers, footers, images, tables — set them in the editor, exactly like Word.
4. Use the editor's **Review** menu for track changes and comments while a document is being reviewed.
5. **Download DOCX** saves the current Word file (the working draft while unpublished, or the published snapshot while published); **Replace** swaps in a different Word file on a draft.

## Document header on individual PDFs

1. Every individual PDF includes its control header and print footer, including uploaded PDFs. The reader, version downloads, email download links, and books use the same document details.
2. Edit **Title**, **Category**, **Type**, and **Key** in **Overview**. Set **Issue date**, **Revision date**, **Approved by**, and **Printed version** for the header. Leave dates and printed version blank to use publication dates and the version number. Leave **Approved by** blank when approval has not been recorded; review attendees are not approvers.
3. Wait for **Saved**, then open **PDF** to preview a working Word document. The header and footer cannot be turned off for individual PDFs.
4. Publish the next version to give readers updated content and frozen header details. Historical source files and signatures are preserved; opening a version adds the standard print layout without replacing its source.

The table is added to the PDF. Your Word working file keeps its own layout. A document book's **Controlled-document block** setting controls the book's tables independently and prints one table per document. The same editable header fields apply to books, including documents uploaded as PDF files.

Individual document headers and document books use the same brand colour. In **Admin** → **Tenant settings** → **Branding**, enter the colour in **Primary color (hex)** and press **Save settings**. Open the draft **PDF** again or press **Regenerate** to see the new colour. Publish the next version to give readers that colour. Already published PDFs keep their saved appearance.

## AI assistant

If AI is set up for your company, an **AI** button appears in the Write toolbar.

1. Click **AI** to open the assistant beside the editor.
2. Ask it to draft the whole document, rewrite a section, or fix specific wording — it edits the document for you, and the editor reloads with the changes.
3. You can also just ask questions; the assistant reads the current draft before answering.
4. Use **Insert at cursor** to place a reply exactly where you are typing instead.

Changes the assistant makes save into the working draft like your own edits — nothing publishes until you click **Publish**.

After the published PDF finishes preparing, **Send email** sends that exact published version. Draft content is never emailed. Each recipient and Cc address receives a private copy. The email shows your name as the sender, and replies come to you.

If the editor says the workspace is unavailable, a platform administrator must restore the workspace before the editor can open or save the file.

The editor is blocked while an administrator is using **View as user**. Exit that session and open the document as yourself.

## Publish a version

1. If the document is Published, click **Unpublish** at the top of the page to return it to Draft.
2. Click **Publish** in the Write toolbar.
3. Add a short note about what changed (optional), then confirm.
4. BeaconHS waits for the Word editor to confirm that the working file is saved. If saving fails or times out, no version is created and you can try again without publishing a blank file.
5. The saved draft is frozen as the next whole numbered version — v1, v2, v3 — and its PDF renders in the background. Imported decimal revisions such as v1.1 stay in the history. Readers see the latest published version while the document is Published. Draft documents stay private until you publish them.

Draft documents show **Publish**. Published documents show **Unpublish**. Only one of these actions appears at a time. **Unpublish** withdraws the document from readers until it is published again.

## Version history

Open the **Versions** tab. Every published version keeps its own PDF and Word file:

- **PDF** — read or print that exact version.
- **DOCX** — download the Word snapshot.
- **Open read-only** — view the old version in the editor without changing anything.
- **View changes** — compare the extracted text with the preceding version. Added and removed lines include their old and new line numbers, and long comparisons are paged. For native Writer redlines, use **Open read-only**; tracked changes and comments remain inside that version's Word file.

Use **Search versions or changes**, **Status**, and **Order** to work through a long version history. The **Reviews**, **Compliance**, and **Activity** tabs have the same search, relevant filters, and **Next** / **Prev** paging, so older records stay available instead of disappearing from the page.

## Acknowledgments (who signed)

The **Acknowledgments** tab is the evidence roster for this document: name, date, version, and whether they signed alone or in a group session. Tap **Signature** to open one person's signature. The list never shows a strip of everyone else's handwriting.

To sign the current published version yourself, tap **Read document** at the top of the page. That opens the same reader field workers use.

For a toolbox talk, tap **Record group sign-off**, or open **Read document** and select **Start safety talk / group sign-off**. Start a new session each time you repeat the talk. Use **Search people or sessions**, **Source**, and **Order** to find a person or a session. Use **Next** and **Prev** to move through the complete history.

The **Approved by** header uses the document’s recorded approval details. Attendance at a management review does not establish approval. If approval details are missing, the header shows a dash.

## Uploaded PDFs

Documents can also be plain uploaded PDFs (scanned or externally produced). Open the **PDF** tab and drop the file into the uploader — there is no editor for these; the file itself is the document. To revise a published PDF, click **Unpublish** at the top of the page, then use **Replace** in the PDF toolbar to upload the revised file. Click **Publish** at the top of the page when it is ready. The document is hidden from readers while it is Draft.

Books preserve the reading orientation of uploaded PDFs, including scanned procedures. Generated headings and the procedure pages should both be upright.

## Organize categories, types, and management reviews

If your role manages Documents, use the document tabs to keep the library organized:

1. Open **Categories** to arrange the library into a hierarchy. Search by category, description, or parent. Use **Level** to show top-level or nested categories, and **Usage** to find categories with or without documents. Use the searchable **Parent** picker to move a category within the hierarchy. Category names must be unique under the same parent, but different branches can reuse a name.
2. Open **Types** to manage classifications such as Policy, Procedure, SDS, and Manual. Use the search box to find a type by name, key, or description. Use **Usage** to show types that are used or unused.
3. The **Management reviews** tab is available only to people with **Manage documents** permission. Open it to record board reviews of the safety management system. **Actions → Print / PDF** on a review gives you the minutes: attendees, documents reviewed, decisions, and actions raised. Under **Documents reviewed**, add the published documents the board reviewed, then click **Save documents**. BeaconHS pins each document to its exact published version, so a later revision cannot change the historical review record. Search by review title, or use **Next review** to show reviews that have or do not have another review scheduled.

Periodic reviews on an individual document also record the exact published version. Open the document's **Reviews** tab, click **Record review**, and explicitly choose the outcome. Historical reviews whose old source did not capture an outcome are labelled **outcome not recorded** instead of being treated as approvals.

## Automate completed group sign-offs

1. Open [Documents manage](/documents/manage) and choose **Automations** → **Sign-offs**.
2. Use **When submitted** for the completed-session event.
3. Add **Send email** and choose the facilitator, People groups, the facilitator's manager, a People group in the facilitator's department, or contacts for the selected site.
4. Turn on **Attach PDF** to include the completed sign-off record.
5. Under **Spreadsheet attachments**, choose an uploaded XLSX template. Add a condition on **Site (id)** when a client-specific workbook should be included only for one site.
6. Turn the Flow on.

Management review automations are separate. Open **Automations** → **Management reviews** when the trigger should be creation of a governance management-review record rather than completion of a toolbox-talk sign-off.

## Build and publish a document book

A document book combines approved documents into one controlled PDF.

1. Open [Document books](/documents/books) and click **New book**.
2. Add published documents from the **Build** panel on the left. Draft, archived, and deleted documents are not available in the picker.
3. Add chapters and sections to structure a long manual, and drag everything into the required order. **Publish book** is unavailable while the order is saving. If saving fails, the previous order returns and the error is shown. Set how it prints in the **Print** panel and fill in the **Settings** panel, then click **Publish book**.
4. BeaconHS checks that every document has a valid published PDF and pins the book to those exact version numbers. If a document is still Draft or its PDF is unavailable, the message names the problem. The book stays Draft. Publish or remove that document, then try **Publish book** again. The version labels update when publication succeeds.
5. A published book's contents, order, and settings are locked. Click **Unpublish** before making changes, then click **Publish book** again when the revised book is ready.

A document cannot be unpublished, archived, or deleted while it belongs to a published book. Unpublish the book first. A document also cannot be unpublished, archived, or deleted while an active compliance obligation requires it. Pause or delete the obligation first. These checks prevent an approved book or live requirement from silently losing its document.

## Archive or delete

- **Archive** (select documents in the list, pick **Archive**) retires a document but keeps it findable under the Archived filter. Use this for superseded documents. Unpublish any book that contains it first. If a document cannot be archived, the result names it and says why — for example, which published book still contains it.
- **Delete** removes a document completely: click **Delete** on the document's page, or select documents in the list and pick **Delete**. Readers lose access and it disappears from all lists. It is removed from draft books, but a published book must be unpublished first. Version history is kept for audit.
- A document that an active compliance obligation still requires cannot be unpublished, archived, or deleted — pause or delete the obligation first.

## Working without signal

The **Overview** details save to this device first and send when signal comes back. The badge at the top shows **Saved on device**, **Offline · saved on device**, or **Synced**. If BeaconHS refuses a value — for example a key another live document already uses — the reason shows under the field. Writing in Word, publishing, and the PDF preview need signal.

## Tips

- Acknowledgments always point at published versions, so you can edit the draft freely without affecting sign-offs.
- Keep one person editing a document at a time.`,
  },
  {
    slug: 'equipment',
    title: 'Equipment',
    group: 'Equipment & PPE',
    iconKey: 'construction',
    summary: 'Look up any unit — its status, who has it, where it is, and its service history.',
    keywords: [
      'equipment',
      'units',
      'asset tag',
      'fleet',
      'machine',
      'tools',
      'tool crib',
      'serial number',
      'work order',
      'maintenance',
      'service records',
      'checked out',
      'custom fields',
    ],
    body: `Equipment is the registry of every unit and tool your company tracks.

## Manage this module

If **Manage** is available to your role:

1. Select **Manage** to open the first setting you can use.
2. Choose a page from the grouped list on the left. The page opens beside the list. On a phone, use **Management page** above the content.
3. Choose **Back to Equipment** to return to everyday work.

**Assets** groups types, categories, and custom fields. **Inspections** contains inspection types. **Operations** contains station settings and vehicle log modes. **Printing** contains QR label design. **Automations** groups **Assets**, **Work orders**, **Inspections**, and **Vehicle log**.

## Record actions

Open **Actions** on a unit for **New work order**, the truck log entry, **Print / PDF**, **QR**, and **Report missing** or **Report found**. Managers find **Delete** or **Restore** in the separated final section. **Delete** is always last. Check-in, check-out, and transfer remain with **Location & custody**.

## Maintenance and inspection schedules

Equipment owns asset inspection schedules, servicing, oil changes, warranties, work orders and maintenance reminders. These do not appear in **Compliance → Due & expiring**. A person's requirement to submit an inspection remains in Compliance.

## Plan the shop work

1. Open **Equipment → Maintenance**. Search by unit name, asset tag, or task. Use **Kind** and **Category** to narrow the list.
2. The summary shows **Overdue**, **Due today**, **Next 7 days**, and **Next 30 days**. The work list is on the left. Scroll inside it and use **Prev** and **Next** below the list.
3. On a computer, the month calendar sits beside the list. Use the month arrows to plan ahead. Select a task to open the unit’s maintenance summary. A busy day shows one count; select it for that day’s paginated list. On a phone, use the work list.
4. Select a unit name to open its maintenance summary without leaving the page. Choose **Start** for an inspection or **Record completed** for periodic maintenance. Maintenance that needs missing settings has **Set up maintenance**.
5. Use **New reminder** for a one-off or repeating job. Choose **Reminders** to change delivery settings. Open **Work orders** separately to review repairs.

The calendar shows scheduled inspections, reminders, and dated maintenance. Usage-only maintenance stays in the work list. Maintenance due status respects whether any condition or all conditions must be met.

## Review fleet inspection status

1. Open **Equipment → Maintenance**, then choose **Inspection status**.
2. Search by unit name, tag or type. Filter by **Overdue**, **Due soon**, **Current** or **Not configured**. Use the pages below the list.
3. Open a unit to edit its inspection schedules. **Current** means every active calendar schedule is more than 30 days away. **Not configured** means the unit has no active calendar schedule, or an active schedule needs a real due date. Schedules with unknown dates stay active. Dated reminders wait until a real due date is entered. It does not mean that an inspection is legally required or that the unit is compliant. Pre-use checks remain on the unit.
4. Managers can open **Inspection types** to configure checklists and default intervals. Each unit's schedule holds its actual next due date.

## Control equipment reminders

1. Open **Equipment → Maintenance**, then choose **Reminders**.
2. Choose whether to **Send equipment maintenance reminders**, select the **Reminder schedule**, then choose **Save**.
3. Recipients and delivery channels use the **Equipment** category under **Admin → Notifications**. The schedule uses the displayed timezone.

Equipment reminders are independent of compliance reminders. Inspection dates and lists remain current when delivery is off. Turning delivery back on allows outstanding, unnotified inspection and reminder cycles to be sent once. Periodic maintenance is evaluated from the latest saved dates and usage readings. Imported oil-change history is retained, including unknown dates and intervals. Migrating existing oil tracking does not send a catch-up email batch.

## Track periodic maintenance

1. Open the unit’s **Inspections** tab, then **Periodic maintenance**.
2. Select **Add maintenance**. A drawer opens.
3. Enter a clear task name and instructions. Select **Oil change** as the maintenance type for oil servicing, or **Other maintenance**.
4. Add a **Calendar interval**, **Engine hours**, **Odometer**, or a custom usage counter. Enter the repeat interval and next due date or reading. Select **Add condition** to combine conditions.
5. Choose **Whichever comes first** or **When all conditions are met**. Select **Save maintenance**.

Use **Edit** to change a task. Turn off **Track this maintenance** to pause it. Unknown intervals, due dates, and readings stay **Needs setup**. They are not counted as completed.

Under **Usage counters**, select **Update reading** to update engine hours, kilometres, or a custom counter. Select **Add counter** for another cumulative measure, such as cycles, tonnes, or miles. Counter units cannot change while maintenance uses the counter. If a meter is replaced or reset, correct its reading, edit the affected task's due thresholds, select **A meter was replaced or reset**, and explain the change. Previous completion evidence stays in history.

## Record maintenance that was done

1. Select **Record completed** beside the task.
2. Enter **Completed on** and the reading for each usage condition. Add **Work performed / reference** and **Cost (optional)** if available.
3. Select **Record completed**.

The next due points advance from the actual completion date and readings. A later equipment reading is kept when recording earlier work. Readings for meters the task does not count on are optional and only update the unit. A reading the task counts on cannot be lower than the one recorded at its last completion. If that meter was replaced or reset, edit the task and select **A meter was replaced or reset** first. The **Log** keeps completion notes, readings, cost, and previous conditions. Use a maintenance log entry to attach a receipt. Saving setup or editing notes does not record work as completed.

In **Inspections**, schedules with a checklist have **Start**. Schedules for outside inspections have **Record completion**: enter the completion date and certificate reference or notes. Saving advances the next due date and adds history. Inspection names and intervals are configured by your company.

## What this is for

Look up any unit to see its department, status, which site it is at, who is holding it, and its service history. No more radio calls asking where the compactor went.

## Where to find it

Open **Equipment** in the left menu. That opens the full list at [Equipment](/equipment).

## Add equipment

1. Open [Equipment](/equipment) and select **Add equipment**. A guided drawer opens. Opening it does not create an equipment record.
2. Select the equipment category from the large cards. Search or use the pages if needed. Your company’s category settings choose which detail sections appear.
3. Choose an equipment type, or select **Add a type that is not listed**. Enter a useful **Equipment name** and unique **Asset tag**. Add a serial number, VIN, or plate; explain when identifying details are unavailable.
4. Select **Continue** through the small detail screens. The category can show make/model, purchase, ownership, road/registration, meters, or specifications. Enter the relevant details or select **Details unavailable / not applicable** and explain why. Complete your company’s required additional fields.
5. Answer both inspection questions. Select the pre-use checklist when required. For scheduled inspections, add the checklist, interval, and first due date. Explain when inspections are not required.
6. Choose whether periodic maintenance is needed. Add the recurring tasks and their calendar or usage conditions, including current usage readings. Pause tasks whose due points still need review, or explain why maintenance is not required.
7. Review the setup, check the confirmation, then select **Create equipment**.

**Back** lets you correct earlier answers. Closing or reloading keeps unfinished answers on this device; no equipment row is created until **Create equipment** succeeds. The record and its schedules save together. Retrying the same save does not create a duplicate. **Add equipment** requires **Manage equipment** permission. If the button is missing, ask an administrator to check your role and permission overrides.

## Look up a unit

1. Open [Equipment](/equipment).
2. Type in the search box — it says **Search equipment or licence plate**.
3. Or filter by **Status** (**In service**, **Out of service**, **In repair**, **Lost**, **Retired**), by **Availability** (**Available for check-out**, **Currently checked out**), by **All departments**, or by **All holders**. Search the holder's name and select the person to show equipment they currently hold.
4. The list shows the **Asset tag**, **Name**, **Category**, **Type**, **Department**, **Status**, **Site**, and **Holder** for each unit.
5. Tap a row to open the unit's page.

On a computer or tablet, rows stay on one line when you search or filter. Long text ends with an ellipsis; hover over it to read the full value, or open the unit. Status labels stay visible. Scroll the table sideways on a narrow screen to see the other columns.

The list starts with **In service** equipment. The top-bar search also shows only **In service** equipment. Select **All statuses** on the Equipment list to find retired or other unavailable units. Search matches asset tags, names, serial numbers, licence plates, VINs, make, model, descriptions, notes, and department, category, or type names, including fields not shown in the table. Plates and other equipment identifiers match with or without spaces and hyphens. The top-bar search, equipment pickers, station search, QR-label list, inspection list, work orders, and vehicle-log summary also find equipment by these fields. Select **Department** in the table header to sort by department. Clear **Holder** to show all holders again. The holder picker only shows people holding equipment you can view. **People** starts on **Active only**. Choose **Include inactive** to search former employees or inactive accounts; changing this choice clears the selected person. Historical records stay in the list. **Export CSV** uses the current filters, including holder, and includes department.

## See who has a unit and where it is

1. Open the unit, then tap the **Location & custody** tab.
2. Select **Custody** to see the current site and holder. **Transfer**, **Check in**, and **Check out** stay above the content when you have permission.
3. Select **Custody history** to see **In**, **Out**, and **Moved** entries together, with date, location, holder, condition, and notes. Search or filter by movement, then use **Prev** and **Next** to browse older entries. Imported location observations appear as **Moved**.

To check a unit in or out yourself, use the station. See [Equipment check-in / check-out](/help/equipment-station).

## Record a custody change

**Check equipment in/out** is a separate role permission. It allows check-in and check-out from the unit, station and dashboard. **Manage equipment** is still needed for **Transfer**, editing the unit, and changing its setup.

1. Open the unit and select **Location & custody**.
2. Select **Transfer** to change its site or holder. Add a note, then select **Record transfer**. When changing only the holder, you can leave the current location as it is, including an imported customer location. New locations can be active customers, projects, sites, or areas. New holders must be active people. The movement is added to **Custody history**, and the drawer closes after saving.
3. Select **Check out** to issue an available unit. Select a person or a **Destination site**. For a truck that stays with an employee, select the person and leave the destination and expected return date blank. The open checkout stays with that person until an explicit check-in, even across multiple job sites. GPS and last-known positions do not change the holder.
4. Select **Check in** to return equipment that has an open check-out, a holder, or a location away from base. This also works for imported equipment without a check-out record. Choose its condition and add a note. The unit returns to the default check-in location configured for the station and its holder is cleared. You need **Check equipment in/out** to return a unit, including equipment issued to you.

An open check-out must be checked in before you can use **Transfer** or a bulk site/holder change. Every check-in, check-out, and transfer appears in the same **Custody history** table. Equipment at a base or the default check-in location, without a holder or open check-out, is checked in. Repair, missing, and retired statuses prevent check-out but do not by themselves mean a unit is checked out.

To update several visible units, select their checkboxes and choose **Transfer to location** or **Assign to holder** in the bulk bar. Search the location or holder field, choose the exact match, then select **Apply**. The search reads the complete current directory in small pages, so a site or person is not hidden just because the workspace is large.

## Check service and maintenance records

1. Open the unit and tap the **Log** tab. Entries are tagged by kind: **Note**, **Maintenance**, **Fuel**, **Incident**, or **Modification**.
2. The **Files** tab holds manuals, certificates, receipts, and photos for the unit.
3. The **Inspections** tab shows the inspection history and anything marked **overdue** or **due soon**.
4. Use the search boxes above **Inspection schedules** and **Reminders** to narrow long lists. Use **Prev** and **Next** to move through every match.

Select an equipment name in the **Maintenance** work list to open its maintenance summary. Use its record link to open the full unit. Use **Inspections** for schedules, periodic maintenance, and reminders, or **Work orders** for its repairs. Each list has search and page controls.

Managers can change **Type**, **Category**, and **Department** on **Overview** by searching the complete tenant catalogue. On **Inspections**, the **Pre-use checklist** (tap **Edit** on the pre-use schedule row) and **Inspection type** also search the full set that applies to that unit's type. A saved inactive choice remains visible on an older unit or schedule. If the picker says more results exist, add more of the name or description.

To assign a department, open the unit, select **Overview**, and choose **Department**. The change saves automatically. Choose **No department** to clear it. Department belongs to the unit and does not change when its site or holder changes. QR labels and equipment PDFs use the saved department.

## View tracker locations

1. Open **Equipment**, then choose **Map**. **Map** opens first. The shared equipment header keeps navigation and filters above the scrolling results. Use the **Map** / **Table** switch on the right of the search and filter row to see location details instead of the map.
2. Search for an equipment tag, name, address, or manual site. Use **Tracker health**, **Movement**, and **Source** to narrow the equipment shown.
3. Click an equipment name in a marker or the table to open **Location & custody**. **Map** shows its last-known position with the observation time and source below it.
4. Choose **GPS history** to search readings by date or time in UTC. Use **Movement** and the page controls to narrow the history.
5. Choose **Tracker details** for reporting times, coordinates, speed, engine state, device serials, and the equipment link. **Custody** and **Custody history** show manual records separately. Units without a linked tracker only show these custody sub-tabs.

The equipment map shows positions from the current page. A unit map shows its latest known position. Click a marker to see equipment and observation details. Nearby equipment is grouped into numbered markers. Select a group to zoom in; groups separate as you zoom. Equipment at the same position stays together so you can choose every unit. Use **Fit view** to see all visible markers, or **Expand** for a larger map. Map tiles use OpenStreetMap; coordinates remain listed if tiles cannot load.

**Reporting** means the GPS observation is within the integration's freshness limit. **Stale location** means the position is older. **No valid GPS fix** and **Never reported** mean a current position is unavailable. **Integration error** means collection failed. **Sync delayed** means successful collection is overdue. **Automatic sync off** means scheduled collection is disabled. **Inactive in source** means the provider removed or deactivated the asset.

GPS history defaults to 90 days. Older readings are removed by nightly cleanup, while the last-known position and manual custody records remain. Ask a platform administrator if you need a longer history window.

Tracker positions supplement the assigned location. They do not transfer equipment, change its holder, check it in, check it out, or mark missing equipment as found. Check the observation time before acting on a retained position. Ask an administrator to review an incorrect tracker link. Equipment GPS history begins when a tracker link takes effect; administrators can view earlier readings on the tracker record.

## Add a log entry (managers)

1. Open the unit, select **Log**, then **Add log entry**.
2. Enter the **Date** and choose the **Kind**.
3. For **Maintenance**, enter an optional **Amount**. Use up to two decimal places. A negative amount records a credit or adjustment.
4. Enter a title if useful and fill in **Details**, then select **Add entry**.

## Edit a log entry (managers)

1. Open the unit and select **Log**.
2. Select an entry's row or date to open **Edit log entry**.
3. Change the date, kind, title, details, or maintenance amount, then select **Save changes**.

Editing requires permission to manage equipment. Changing the kind away from **Maintenance** clears its amount. If someone else saves the entry while your drawer is open, reopen it before saving or deleting. Closing the drawer leaves the entry unchanged. Saved edits appear in the audit history.

## Delete a log entry (managers)

1. Open the unit and select **Log**.
2. Select the entry's row or date to open **Edit log entry**.
3. Select **Delete entry**, then confirm the deletion.

Deleting requires permission to manage equipment. The entry is permanently removed from the log, and its previous values remain in the audit history. Attached files are kept. Cancel the confirmation to keep the entry.

The log shows the saved **Amount**. Other kinds do not have an amount. Use **Kind** to filter entries, the search box to find details, and **Prev** and **Next** to move through the results. Imported expense history appears as **Maintenance** entries with its original expense amount and source details. A blank amount means the source did not record one.

Categories organize equipment in the register, filters, and reports. Maintenance expense history is kept in the equipment log. Billing rates, charges, revenue, and accounting remain in the external financial system.

## Add company-specific fields (managers)

Use custom fields when your company needs an equipment detail that is not built in.

1. Open [Equipment custom fields](/equipment/custom-fields) from **Manage** → **Custom fields**.
2. Use **Search custom fields…** or **Status** to find an existing field. Select **New field** to add one.
3. Enter the label and field type. Choose **All types** or one equipment type under **Applies to type**.
4. Select **Create field**. The field appears on each matching equipment record and saves inline.

The field type is fixed after creation. Changing a field's scope, removing a choice option, or tightening a number range can remove saved values that no longer fit; BeaconHS warns you before it saves. **Delete field** permanently removes the field and every value captured under it. If a saved report or Insights Card uses the field, BeaconHS blocks **Hidden** and **Delete field** until you remove that reference.

The **Custom fields** count on [Equipment types](/equipment/types) shows definitions scoped to each type. A type cannot be deleted until its scoped custom fields are moved to another scope or deleted.

## Work orders

If your role can see them, work orders track repairs. The list uses compact, uniform rows. Long summaries are shortened in the table; open the row to read the full work order.

1. On a unit, tap the **Work orders** tab to see repairs for that unit.
2. Or open the full list at [Work orders](/equipment/work-orders).
3. Statuses run from **Open** through **In progress** and **Awaiting parts** to **Repaired**, **Verified**, and **Completed**.
4. Use **All assignees** and **All equipment types** to search the filter values used by work orders you are allowed to open. If a picker says more results exist, add more of the person's name or equipment type. **People** starts on **Active only**. Choose **Include inactive** to search former employees or inactive accounts; changing this choice clears the selected person. Historical records stay in the list.

${CSV_EXPORT_LIMIT_GUIDANCE}

## Working without signal

On a unit's page, every field — including company-specific fields — saves to this device first and sends when signal comes back. The badge at the top shows **Saved on device**, **Offline · saved on device**, or **Synced**. Work orders, log entries, files, custody changes, schedules, and reminders need signal. Without signal, BeaconHS says **You need signal for this step. Your answers are saved on this device.**

## Tips

- A red **missing** badge means someone reported the unit missing. If you find it, tell your supervisor.
- Each unit names the **Pre-use inspection** form its crew gets. If that form belongs to a different equipment type, the unit shows a warning — a boom lift handed the scissor-lift checklist is the classic case. Crews can still start the form the unit names. To clear the warning, correct the unit's **Type** or pick the right form. Managers set which equipment type a form belongs to under **Manage** → **Inspection types**; a form left unassigned can be used on anything.
- **Print / PDF** on a unit gives you its asset record sheet. **Actions → QR** prints the tag that goes on the unit — they are two different documents.
- Need to inspect a unit before use? See [Inspections](/help/equipment-inspections).

When you choose **Record completed maintenance**, you can record **Engine hours** and **Odometer** even for calendar-based maintenance. Leave unused readings blank. Readings required by a usage condition must be filled in. Saved readings appear in the equipment log and update the current meter without changing the maintenance schedule. In the new-equipment wizard, **Pre-use checklist** includes both pre-use and daily checklists that apply to the selected equipment type. The same daily checklist can still be used in a scheduled inspection.

Open a work order from the list to use its drawer. **Overview**, **Action taken**, **Status**, and **Activity** stay inside that drawer. Closing the drawer returns to the same search, filters, and page.`,
  },
  {
    slug: 'equipment-station',
    title: 'Equipment check-in / check-out',
    group: 'Equipment & PPE',
    iconKey: 'link',
    summary: 'Scan units in and out at the station so everyone knows who has what.',
    keywords: [
      'check out',
      'check in',
      'station',
      'scan',
      'scan gun',
      'QR code',
      'tool crib',
      'sign out tools',
      'kiosk',
      'PIN',
      'badge',
      'return equipment',
    ],
    body: `The station is where you scan equipment in and out, so the system always knows who has what.

## What this is for

When you take a unit, scan it out under your name. When you bring it back, scan it in. "Checked in" means the unit is back at its home base — the yard or shop it belongs to.

## Where to find it

Open **Equipment** in the left menu, then go to the **Check-in / out station** at [the station page](/equipment/station). It works with a USB scan gun, your phone camera, or by typing a tag. To search without a scan, type a name, licence plate, VIN, or other equipment detail; select the correct unit from the results.

## Permission

Your role needs **Check equipment in/out** to use the station. An administrator can enable it under **Admin → Roles → your role → Permissions → Equipment**. It is separate from **Manage equipment** and is not automatically granted to all employees. Existing equipment managers keep their check-in/out access.

## Check a unit out

1. Open the [station](/equipment/station).
2. Scan your badge first, type your name in the scan box, or search **Active holder**. You will see **Active holder set** — that is you.
3. If the unit is going to a fixed site, choose **Check-out destination**. Leave this blank when it stays with the selected person, such as a foreman’s truck. No expected return date is needed for an ongoing assignment.
4. Leave **Review before saving** selected. Scan a tag, or search by name, plate, VIN, or tag and select the correct unit. It appears under **Pending equipment**. Repeat for the other units. Adding the same unit twice keeps one pending item. Pending items are cleared when you leave or reload this page.
5. Check each pending action. Use its **Check out** or **Check in** selector to change it. Use **Remove** or **Clear pending** to cancel unsaved items. Search and filter the pending list, and use its page controls for a longer batch.
6. Select **Review movements**. Check the equipment, **Holder**, and **Destination**. You can issue equipment to a person, a destination, or both. A person-only assignment shows **Stays with the selected person**.
7. Select **Confirm movements** to save, or **Back** to make changes. Successfully saved items leave the pending list. Rejected items stay pending with an explanation; check the equipment record if the connection failed before retrying.

## Check a unit back in

1. Open the [station](/equipment/station).
2. Choose **In** under **Scan does**. Scan a tag or search and select equipment to add it to **Pending equipment**.
3. Select **Review movements**. Check **Return location**: check-ins return to the configured default check-in location and clear the current holder. **Check-out destination** does not change the return location.
4. Choose **Return condition** when required. Any return notes and condition apply to all check-ins in this batch. Use separate batches when equipment has different conditions.
5. Select **Confirm movements**. Each saved item shows **Checked in**. If no default check-in location is configured, ask a manager to set it first.

The **Scan does** setting controls the action when each unit is added: **Toggle** chooses out if it was in, or in if it was out. Choose **Out** or **In** to move a batch one way. Changing this setting does not change items already pending; use their action selectors.

## Use a scan gun for immediate movements

Choose **Instant scanning** when you want each scan or selection to save immediately. Set the holder and destination first, then scan the badge and equipment as usual. The mounted kiosk starts in this mode. The signed-in station starts in **Review before saving** on desktop and phone.

Finish or clear pending items before switching modes. **Instant scanning** still opens the review screen for check-ins when a return condition is required.

## Configure the station (managers)

1. Open the station and select **Station settings**.
2. Search **Default check-in location** and choose where returned units go.
3. Under **Locations that count as “checked in”**, search or filter the location list. Use **Prev** and **Next** to move through every match. Selecting a base checkbox saves it immediately without clearing base locations on other pages.
4. Choose the scan behaviour, holder requirement, condition prompt, sound setting, and optional kiosk PIN.
5. Select **Save settings**. Base-location checkboxes are already saved separately.

## Print QR tag labels (managers)

Each unit's QR page has a **Download label PDF** button — a print-ready tag at your company's label size, made for shipping-label printers.

1. To tag many units at once, open [Equipment](/equipment).
2. Search by asset tag, name, licence plate, VIN, or other equipment details. Use the list filters to narrow the results.
3. Select equipment using the row checkboxes. In the selection bar, choose **Create QR codes**, then tap **Create QR codes**. One PDF downloads with one tag per page. The selection applies to the current page. Clear it before choosing another batch. Deleted or unavailable equipment cannot be printed.
4. To change what the tag looks like — size, layout, fields — open **Equipment** → **Manage** → **QR label design** to open the full-height editor. Use the settings panel to change the size, insert items, and edit fields.
5. The whole label fits the available canvas automatically. Use **Zoom in** and **Zoom out** for detail, the percentage button for **100%**, or **Fit to window** to see the whole label again. You can also pinch your trackpad or hold Ctrl/⌘ while scrolling over the canvas. When zoomed in, scroll inside the canvas to reach the edges.
6. Use **Full screen** for more room. Press Escape to return. Tap **Save label design** when done, or use the back arrow to return to **Manage equipment**.

## Scan a QR label with your phone

1. Every tagged unit has a QR label. Scan it with your phone camera.
2. It opens the signed-in station with that unit under **Pending equipment**. Opening the link does not save a movement. Check the action, holder, and destination, then select **Review movements** and **Confirm movements**.
3. On the station page itself, you can also tap the camera button (**Scan with camera**) and point your phone at a tag.

## Use the mounted tablet kiosk

Some yards run a tablet at the door in kiosk mode.

The shared kiosk uses the workspace's **Default language** because no member is signed in.

1. Walk up to the tablet. If it is locked, enter the yard PIN and tap **Unlock kiosk**.
2. Scan your badge or search **Active holder**.
3. Choose a **Check-out destination** if needed. **Instant scanning** saves each scan immediately. Choose **Review before saving** to collect units and confirm them together.

The kiosk locks automatically when the workspace is suspended or archived. Ask a platform administrator to restore the workspace before using it again.

## Tips

- Made a mistake? Tap **Undo** next to the entry in the **This session** list. Review the reverse movement, including the holder and destination for a new check-out, then select **Confirm movements**. It only shows as undone after saving.
- Not sure who has a unit? Look it up — see [Equipment](/help/equipment).`,
  },
  {
    slug: 'equipment-inspections',
    title: 'Inspections',
    group: 'Equipment & PPE',
    iconKey: 'clipboard-check',
    requiredPermission: 'equipment.read.self',
    summary: 'Do a pre-use or scheduled inspection on a unit and log any defects.',
    keywords: [
      'inspection',
      'pre-use',
      'pre-trip',
      'circle check',
      'walkaround',
      'checklist',
      'pass fail',
      'defect',
      'work order',
      'equipment inspection',
    ],
    body: `Do your pre-use and scheduled equipment inspections here instead of on paper.

## Record actions

In an inspection panel, open **Actions** beside its result for the PDF, **Pass all**, submit, or reopen commands that are available. Managers find **Delete** or **Restore** at the bottom. Work-order records also use **Actions** for PDF, email, **Mark complete**, and **Reopen**, with **Delete** or **Restore** last.

## What this is for

Before you run a unit — or on its service schedule — you walk through a checklist and mark each item pass or fail. Failed items get logged with details, and serious ones can automatically open a work order for the shop.

## Where to find it

Open **Equipment** in the left menu, then go to [Inspections](/equipment/inspections). You can also start a check straight from a unit's page: open the unit and tap the **Inspections** tab. That tab is split into **Schedules**, **Periodic maintenance**, **Reminders**, and **History**. Periodic maintenance tracks recurring servicing separately from inspections and one-off reminders. **Schedules** lists every check the unit is set up for, with the pre-use check first, and each row has a **Start** link that opens that check right there.

Walking a site instead of checking a unit? Those live separately — see [Site inspections](/help/inspections).

## Perform a check

1. Open [Inspections](/equipment/inspections) and tap **New inspection**. A panel opens — there is no separate page to fill in first.
2. Choose **Registered unit** to search the fleet, or **Rental / unregistered** for a unit that is not in the equipment register.
3. For a registered unit, pick the **Equipment item**. The **Inspection** list then shows only what is set up on that unit — its pre-use checklist and its schedules. If what you expect is missing, the unit needs it set up on the **Schedules** sub-tab first.
4. For a rental, enter the equipment name, serial or asset identifier, and provider, then choose the **Location** — the customer, project, site, or area the unit is working at. Registered-unit checks also have a **Location** field. Rentals can only take pre-use inspections; their periodic certification belongs to the rental company.
5. Search the **Inspection** list and select the check you need. Search covers the full eligible list, including checks beyond the first page. If more results exist, narrow your search. Then tap **Start inspection**. If starting fails, the panel keeps your entries and shows an error so you can retry.

Starting from a unit's own page is quicker still: on the **Inspections** tab, tap **Start** on the schedule row you need. The check is already known, so nothing is asked twice and the inspection opens over the unit's page.
6. Check **Performed**, **Location**, and **Hours / meter reading**. When you submit, the reading updates the unit's real hour meter; a backdated inspection does not replace a newer reading. Go through each required item and tap **Pass**, **Fail**, or **N/A**. **N/A** is available only when the inspection type allows it. An item marked **Optional** may be left blank.
7. Your answers save as you go, to this device first, so you can keep going with no signal. The badge at the top shows **Saved on device**, **Offline · saved on device**, or **Synced**. You can stop and come back later; the inspection stays **In progress**.

## Record a failed item

1. Tap **Fail** on the item.
2. Set the **Severity**: **Low**, **Medium**, **High**, or **Critical**.
3. Fill in **What's wrong?** with a short note, and **Action taken** if you did something about it.
4. Add a photo if the item asks for one. Tap **Take photo or upload** to use the camera or choose pictures from your phone's photo library. Tap the pencil button to add a caption or mark up the photo. Tap the trash button to remove the wrong photo, and use the arrow buttons to change the order. The app will not let you submit until required comments and photos are filled in.

## Submit the inspection

1. If **Pass all remaining** is shown and everything left is fine, tap it to fill in the remaining pass/fail items. Some inspection types turn this shortcut off.
2. Tap **Submit**.
3. The result shows as **pass** or **fail** in the list. Failed items can spawn a work order automatically, so the shop sees the defect without a phone call. A small **Work order** tag appears on the failed item when that happens.

Rental inspections do not create fleet work orders because there is no registered unit to attach them to. A failed rental inspection opens a corrective action instead.

From the dashboard, use **Inspect any unit** on **My equipment** to start this same flow even when no unit is checked out to you.

Imported or inspection-level evidence appears under **Record photos**. Reopen the inspection before editing, removing, or reordering those photos. Photos added to a checklist item stay on that item and are also available to the submitted-inspection email flow.

## Attach a certificate or other PDF

1. Open the inspection and scroll to **PDF attachments**.
2. If you have **Manage equipment** permission, tap **Attach PDF** and choose your file. You can do this on a submitted or closed inspection.
3. Tap a file name to open it. To take a file off the inspection, tap **Remove PDF** and confirm.

Tap **Activity** to see the record's history. The section starts collapsed.

## Reopen an inspection

If you have permission to perform equipment inspections, open a submitted or closed inspection and tap **Reopen**. The inspection returns to **In progress**, clears its old submission and closure stamps, and recalculates its result when you submit it again.

## Manage inspections and work orders

The [Inspections](/equipment/inspections) list shows each inspection's **Location**. Tap a column heading to sort by it. The search box also matches the location name.

Managers can **Delete** an inspection and use **Include deleted** to find and **Restore** it. Deleting, restoring or reopening recalculates the unit's inspection schedule. History is retained.

Select a work-order row to open its full drawer. Edit details and work notes, change its status, **Mark complete**, or **Reopen** a closed order. Managers can **Delete** and **Restore** work orders. Equipment records also have **Delete** and **Restore**; check a unit in before deleting it.

On an equipment record, **Condition** uses one to five stars. In **Log entries**, **Kind** sits beside search.

To add a photo of a unit, open the unit. Under the picture at the top of its card, tap **Take photo or upload** to use the camera or choose a picture from your device. The new photo replaces the old one. Tap **Remove photo** to take it off. Equipment managers can change unit photos, and every change is recorded in the unit's history.

In the inspection type builder, open **Settings → Behaviour** and set **Allow N/A**. This applies to new inspections; existing inspections keep their original checklist.

## Automatic emails and alerts (managers)

If you manage equipment, submitted inspections can send emails on their own — for example, the result (with a PDF copy) to the shop.

1. Open the Manage workspace at [Equipment manage](/equipment/manage) and tap **Automations** → **Inspections**.
2. Under **Automations**, select **Inspections**, then add the **A record is submitted** trigger.
3. Connect actions like **Send email**, **Notify role**, or **Create CAPA**.
4. Turn the flow on. It runs every time an inspection is submitted.

## Working without signal

You need signal to submit the inspection, use **Pass all**, reopen, delete, or add photos. BeaconHS sends your saved answers before it submits. Without signal, BeaconHS says **You need signal for this step. Your answers are saved on this device.** See [Working without signal](/help/forms) for how recovery and conflicts work.

## Tips

- Use the **Status** chips on the list — **All**, **Draft**, **In progress**, **Submitted**, or **Closed** — to find an inspection you started earlier.
- The inspection picker lists the check you do most often first: pre-use at the top, then daily, weekly, monthly and annual. The annual check is never the first thing you land on.
- Choose **Actions → Print / PDF** in the equipment inspection panel for a paper copy with every criterion listed line by line.
- Never pencil-whip it. A failed item with a photo gets fixed a lot faster than a fake pass.
- Inspecting your harness or hard hat instead? That lives in [PPE](/help/ppe).

Select an inspection reference in the list to open its drawer directly. Your search, filters, and page stay in place when you close it.`,
  },
  {
    slug: 'ppe',
    title: 'PPE',
    group: 'Equipment & PPE',
    iconKey: 'hard-hat',
    summary: 'See the PPE issued to you, inspect it, report damage, and return it.',
    keywords: [
      'PPE',
      'personal protective equipment',
      'harness',
      'harness inspection',
      'hard hat',
      'gloves',
      'safety glasses',
      'fall arrest',
      'issued',
      'damaged',
      'out of service',
      'return to service',
      'defect',
      'return gear',
      'custom fields',
      'other PPE',
      'rental',
      'rented harness',
      'client-supplied',
      'subcontractor gear',
      'own gear',
      'supplied by',
    ],
    body: `PPE tracks the protective gear issued to you — harnesses, hard hats, gloves, glasses — through its whole life.

## Manage this module

If **Manage** is available to your role:

1. Select **Manage** to open the first setting you can use.
2. Choose a page from the grouped list on the left. The page opens beside the list. On a phone, use **Management page** above the content.
3. Choose **Back to PPE** to return to everyday work.

Under **Automations**, choose **Inspections**.

## Record actions

Open **Actions** on a PPE record to issue the item, return it to service, or change its status when your role allows it. **Delete** is in the separated final section.

## What this is for

Every serialized item has its own record: who holds it, when it was last inspected, and when the next inspection is due. You use it to check your own gear, log inspections, and report damage.

## Where to find it

Open **PPE** in the left menu. That opens the list at [PPE](/ppe). It starts on **Active** gear — everything in stock, issued, returned, or out of service. Discarded and expired items are still there: pick **Discarded**, **Expired**, or **All statuses** from the **Status** filter. Search by type, category, serial number, size, notes, or the current holder's name, employee number, email, or job title. Search includes details not displayed in the table. **Export CSV** follows the current search, status, type, holder, and inspection filters and the selected sort order. **Holder** is a search box — start typing a name, and it finds people who hold gear now or ever did, so returned and discarded items stay findable. Sort by **Status changed** to see what moved most recently. **People** starts on **Active only**. Choose **Include inactive** to search former employees or inactive accounts; changing this choice clears the selected person. Historical records stay in the list.

## See your issued gear

1. Open [PPE](/ppe).
2. Find your items — **Assigned to** shows the holder and assignment date. **Inspection** shows **Overdue**, **Due today**, **Due soon**, **Current**, **Never inspected**, or **Not required**.
3. Tap an item to open it. The **Status & schedule** panel shows **Currently with**, **Last inspection**, and **Next inspection due**.

The **My PPE** dashboard card shows assigned gear with an inspection checklist. Gear that needs no inspection is hidden from this card. **View all** opens the PPE register with your name already selected in the **Holder** filter, even when the card is empty. Clear that filter to browse other holders. Full item names and serial numbers wrap onto extra lines on a phone. Annual inspection warnings appear below the item details when an annual check is missing, due, or coming due. Current annual inspections and pre-use checks do not have a status badge here. Items marked **Out of service** must not be used. Tap **Inspect** beside an item with a pre-use checklist to open that checklist directly. The annual warning does not change which checklist the shortcut opens. Only PPE managers can record annual inspections. **Inspect other PPE** at the bottom of the card checks gear that is not in the register.

## Review all PPE inspections (managers)

People with **Manage PPE** permission can open **PPE → Inspections**, between **Records** and **Manage**. This list covers every PPE inspection: registered items, historical items, and other PPE that is not in the register. Search by item, serial number, supplier, inspector, location, or notes. Filter by kind, result, status, or **Register** and **Other PPE**, select a column heading to sort, and use **Prev** and **Next** to move through results. Select the PPE item to open that exact checklist on the same page, or **PDF** to print it. In the checklist, **Open PPE item** goes to a registered item's record. **Inspect other PPE** is at the top of this list too.

## Inspect your PPE

Do a quick pre-use check before you trust your gear. Annual inspections are recorded separately by people with **Manage PPE** permission. On a phone, tapping a record opens its pre-use checklist when available; other items open their detail page.

Items marked **Discarded** or **Expired** are historical records. They cannot be inspected or issued again. You need **Inspect PPE** permission to record an inspection. Ask your administrator to add it to your role if you need to perform checks and the buttons are missing.

1. Open the item and tap the **Inspections** tab.
2. Tap **Pre-use** for a quick check. People with **Manage PPE** permission can choose **Annual** for the full periodic inspection.
3. Answer every criterion: **Pass**, **Fail**, or **N/A**.
4. If a criterion fails, describe what is wrong in **What failed?**.
5. Add **Photo evidence** wherever it is required. Tap **Take photo or upload** to use the camera or choose pictures from your phone's photo library. You can also add optional photos to another answered criterion.
6. Choose an optional **Location** and an optional **Supervisor** from active people, or choose **None**. Add anything worth flagging overall in the **Notes** box.
7. Tap **Record inspection**. If something failed, the button reads **Record failed inspection** — that is fine, record it honestly.

If saving fails, the panel shows an error and keeps your answers, notes, and photos. Correct the issue shown and retry.

The result is worked out from your answers. An all-**N/A** checklist stays **N/A** instead of being shown as a pass. A high-severity failure automatically opens a corrective action, so it gets dealt with.

**A failed inspection takes the item out of service.** It stays with you — it is physically in your hands — but it cannot be issued to anyone until it passes again. Stop using it.

## Inspect PPE that is not in the register

Rental gear, a client's harness, a subcontractor's gear, or your own: check it before you use it, even though it has no record in [PPE](/ppe).

1. Open [PPE](/ppe) and tap **Inspect other PPE**. The **My PPE** dashboard card has the same link.
2. Choose the **PPE type**. Only types with a pre-use checklist appear. Tap **Change** to pick a different type.
3. Enter the **Serial number** and who it was **Supplied by**: the rental company, client, subcontractor, or your own gear. Both are optional, but they help trace the gear later.
4. Answer every criterion, describe every failure, and add any required photos, the same as a registered item.
5. Choose an optional **Location** and **Supervisor**, add **Notes**, and tap **Record inspection**.

Other PPE only takes pre-use checks. Annual inspections and recertification belong to whoever owns the gear. A failed check is recorded, and nothing else happens: there is no item to take out of service and no corrective action. Tag the gear out, stop using it, and return it to whoever supplied it.

The saved checklist opens as soon as you record it. Find it later in **PPE → Inspections** with the **Other PPE** filter. Checks recorded as "Other PPE" in the old Beacon app are there too, with the old harness and lanyard details in **Notes**.

## Return failed gear to service

Only people with permission to return PPE to service (usually health and safety or an admin) can clear an out-of-service item. People with **Inspect PPE** permission can still record ordinary pre-use checks on gear that is in service.

1. Open the item, then choose **Actions → Return to service**.
2. Work through the checklist as normal.
3. If everything passes, the item goes back into service with its holder. If anything fails, it stays out of service.

To review the evidence later, open the **Inspections** tab and tap **View checklist** on the inspection. It opens a panel with every question, answer, failure reason, severity, and photo — all kept exactly as recorded even if the checklist or a user account changes later. Tap **Print / PDF** in that panel for a printable copy with each item listed line by line.

## Report damaged gear

Frayed strap, cracked shell, missing buckle — report it as soon as you spot it.

1. Open the item and tap the **Issues** tab.
2. Tap **Report defect**.
3. Describe the problem in the **What's wrong?** box.
4. Tap **Report defect** to log it. Open reports stay visible until someone resolves them. Stop using the item until you are told it is safe.

The issue list shows each report's **Source**. A manual report is labelled **manual**. A defect imported from an inspection keeps its exact source inspection in the record and in generated PDFs.

## Add company-specific fields (managers)

1. Open [PPE custom fields](/ppe/custom-fields) from **Manage** → **Custom fields**.
2. Use **Search custom fields…** or **Status** to find a field. Select **New field** to add one.
3. Enter the label and field type. Choose **All types** or one PPE type under **Applies to type**.
4. Select **Create field**. The field appears on each matching PPE record and saves inline.

The field type is fixed after creation. Changing a field's scope, removing a choice option, or tightening a number range can remove saved values that no longer fit; BeaconHS warns you before it saves. **Delete field** permanently removes the field and every value captured under it. If a saved report or Insights Card uses the field, BeaconHS blocks **Hidden** and **Delete field** until you remove that reference.

The **Custom fields** count on [PPE types](/ppe/types) shows definitions scoped to each type. A type cannot be deleted until its scoped custom fields are moved to another scope or deleted.

## Return an item

When you leave a site or swap out gear, hand the item back to your supervisor or whoever issued it. They will mark it **Returned** in the system. The **History** tab keeps every change with the date, who made it, who the gear went to, and any note. Whoever issues gear can set the **Issue date** if it was handed over earlier than it was entered.

## Automatic emails and alerts (managers)

If you manage PPE, recorded inspections can send emails on their own — for example, a failed harness check straight to the safety manager. Email and PDF templates can include the saved checklist and inspection photos.

1. Open the Manage workspace at [PPE manage](/ppe/manage) and tap **Automations** → **Inspections**.
2. Under **Automations**, select **Inspections**, then add the **A record is submitted** trigger.
3. Connect actions like **Send email**, **Notify role**, or **Create CAPA**.
4. Turn the flow on. It runs every time an inspection is recorded, including other PPE. Use the **Other PPE (not in the register)** and **Supplied by** fields in conditions and templates. A flow cannot change an item status for other PPE, because there is no item.

${CSV_EXPORT_LIMIT_GUIDANCE}

## Working without signal

A PPE inspection is created when you submit it. Until then, your answers, failure reasons, and notes stay on this device as you go. If the page closes, open the inspection again: **Recovered unsynced changes** appears and your answers are back. Tap **Discard and start over** to clear them.

You need signal to submit the inspection and to add photos. Without signal, BeaconHS says **You need signal for this step. Your answers are saved on this device.**

On a PPE item's page, the item's fields — including company-specific fields — save to this device first and send when signal comes back.

## Tips

- **Next inspection** on the list shows what is coming due — do not let your harness inspection lapse.
- Certificates from third-party recertifications (like annual fall-arrest inspections) live on the item's **Certificates** tab.`,
  },
]
