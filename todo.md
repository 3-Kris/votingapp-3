# Voting App - Features

## Progress Tracking

### Add Participant Details (National ID, Gender, Address)
- [x] Step 1: Analyze current form, script, and styles
- [x] Step 2: Update `index 2.html` with National ID, Gender, Address, City, Phone, Email fields
- [x] Step 3: Update `script.js` to capture, validate, store, and display the new fields
- [x] Step 4: Update `styles.css` for the new form layout and participant card details
- [x] Step 5: Verify all field IDs match between HTML and JS

### One Person Votes Only Once
- [x] Add `hasVoted` state flag
- [x] `vote()` blocks any further votes after the first one (shows alert)
- [x] Vote buttons disabled after voting; chosen candidate shows "✅ Voted"
- [x] Reset Votes clears the voted state (allows a new voting round)
- [x] Added `.btn-vote:disabled` CSS style

### Password Authentication for Removing Participants
- [x] Added `DELETE_PASSWORD = 'kris'` constant
- [x] `deleteCandidate()` now prompts for the password before removing
- [x] Incorrect password → alert shown, participant NOT removed
- [x] Correct password (`kris`) → proceeds to confirmation, then removes

### Welcome / Start Page
- [x] Created `index.html` as a welcome/start page greeting the voter
- [x] Added a "Next" button that navigates to the dashboard
- [x] Added `.welcome-container`, `.welcome-card`, `.btn-next` styles

### Hide/Show Registration Form
- [x] Registration form is hidden by default (`display:none`)
- [x] Added a "📝 Register Participant" toggle button
- [x] Clicking the button shows the form and changes label to "🙈 Hide Registration"
- [x] Clicking again hides the form and restores the label

### Election Dashboard
- [x] Created `dashboard.html` showing all present elections as cards
- [x] Added a fixed "➕ Add Election" button in the top-right corner
- [x] Add Election opens a modal (name, description, end date) saved to localStorage
- [x] Clicking an election card routes to the voting page (`index 2.html`)
- [x] Voting page header shows the selected election name
- [x] Welcome page "Next" button now goes to the dashboard first

## Fields

- Full Name (required)
- National ID (required, duplicate check)
- Gender (dropdown: Male / Female / Other / Prefer not to say)
- Address (street)
- City
- Phone (validated)
- Email (validated)
- Image URL / Upload (existing)

