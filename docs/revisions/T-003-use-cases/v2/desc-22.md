| Field | Description |
|---|---|
| Use Case Name | Manage Profile |
| Purpose | To enable users to update their personal details and password and to switch between their organization profiles. |
| Triggering Actor | Student, SBO Officer, Organization Admin, Department Head, SAO |
| Brief Description | Users edit their name, email, contact number and notification preferences on the profile page and change their password. A change of name or email asks for the current password. Users who hold profiles in more than one organization switch the profile they are working in. |
| Precondition | The user is logged into the system with an existing profile. |
| Post-condition | The user's profile or password has been updated, or the chosen organization profile is now the active one. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The user accesses the profile page from the side panel. | 1.1. Displays the profile page with editable fields (e.g., name, email, contact number, notification preferences). |
| 2. The user edits the desired details and submits the changes. (Edit Profile Details) | 2.1. Validates the name, email and contact number for completeness and correctness. (Validate Profile Changes)<br>2.2. If the name or email changed, requires the current password.<br>2.3. If invalid, displays an error message and prompts correction.<br>2.4. If valid, saves the profile and displays the updated details. |
| 3. The user enters the current password and a new password with its confirmation, and submits them. (Change Password) | 3.1. Checks that the current password is correct. (Validate Current Password)<br>3.2. If incorrect, or if the new password is shorter than 8 characters or not confirmed, displays an error message.<br>3.3. If valid, saves the new password, ends the user's other sessions and displays a confirmation. |
| 4. The user opens the profile switcher. | 4.1. Lists the profiles of the account with their organizations and marks the active one. (View My Profiles) |
| 5. The user selects another organization profile. (Switch Organization Profile) | 5.1. Checks that the profile belongs to the user and that the profile and its organization are active.<br>5.2. If not, displays an error message.<br>5.3. If so, makes it the active profile and displays the user's details under that organization. |

<!-- SOURCES
Paths are under C:/BSIT/React/Hiusa-FULL/server. Fields and wording of Precondition follow the reference's Manage Profile description (p98). Actors: design.json uc02 (All Users, listed as the five roles).
Step 1: app/Http/Controllers/UserController.php:1131 (the profile payload the page shows), routes/api.php:98 and 99 (profile routes, every role).
Step 2: UserController.php:1096 (updateProfile), :1100-1113 (validation of first_name, last_name, contact_number format, unique email), :1115-1125 (changing name or email needs the current password: "Enter your current password to change your name or email." / "Current password is incorrect."), :1129 (update), :1131 (returns the updated profile).
Step 3: UserController.php:1134 (updatePassword), :1138-1141 (current password required, new password min 8 and confirmed), :1143-1145 ("Current password is incorrect." 422), :1151 (saves the new password), :1152 (deletes the account's other tokens), :1154 ("Password updated successfully.").
Step 4: app/Http/Controllers/AccountProfileController.php:25 (index, the account's profiles with organization and the active profile id).
Step 5: AccountProfileController.php:38 (switch), :41-44 (refused with "Account profile not available." unless the profile is the user's own, active, with an active organization), :51-54 (token profile changed, active profile and user payload returned).
-->
