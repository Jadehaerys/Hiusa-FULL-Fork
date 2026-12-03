| Field | Description |
|---|---|
| Use Case Name | Manage Profile |
| Purpose | To enable users to update their details and password and to switch between their organization profiles. |
| Triggering Actor | Student, SBO Officer, Organization Admin, Department Head, SAO |
| Brief Description | Users edit their name, email, contact number and notification preferences and change their password. A change of name or email asks for the current password. Users with profiles in several organizations switch the active profile. |
| Precondition | The user is logged into the system with an existing profile. |
| Post-condition | The user's profile or password is updated, or the chosen profile is active. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The user accesses the profile page from the side panel. | 1.1. Displays the profile page with editable fields (e.g., name, email, contact number). |
| 2. The user edits the details and submits the changes. | 2.1. Validates the name, email and contact number.<br>2.2. If the name or email changed, requires the current password.<br>2.3. If invalid, displays an error message and prompts correction.<br>2.4. If valid, saves the profile and displays the updated details. |
| 3. The user enters the current password and a new password with its confirmation. | 3.1. Checks the current password.<br>3.2. If incorrect, or the new password is shorter than 8 characters or not confirmed, displays an error message.<br>3.3. If valid, saves the new password and ends the other sessions. |
| 4. The user opens the profile switcher and selects another organization profile. | 4.1. Lists the profiles and marks the active one.<br>4.2. Checks that the profile belongs to the user and that it and its organization are active.<br>4.3. If not, displays an error message.<br>4.4. If so, makes it the active profile. |

<!-- SOURCES
Paths are under C:/BSIT/React/Hiusa-FULL/server. Fields and wording of Precondition follow the reference's Manage Profile description (p98). Actors: design.json uc02 (All Users, listed as the five roles).
Step 1: 1.1 app/Http/Controllers/UserController.php:1131 (the profile payload the page shows), routes/api.php:98 and 99 (profile routes, every role).
Step 2: UserController.php:1096 (updateProfile), :1100-1113 (validation of first_name, last_name, contact_number format, unique email), :1115-1125 (changing name or email needs the current password: "Enter your current password to change your name or email." / "Current password is incorrect."), :1129 (update), :1131 (returns the updated profile).
Step 3: UserController.php:1134 (updatePassword), :1138-1141 (current password required, new password min 8 and confirmed), :1143-1145 ("Current password is incorrect." 422), :1151 (saves the new password), :1152 (deletes the account's other tokens), :1154 ("Password updated successfully.").
Step 4: 4.1 app/Http/Controllers/AccountProfileController.php:25 (index, the account's profiles with organization and the active profile id). 4.2 to 4.4 AccountProfileController.php:38 (switch), :41-44 (refused with "Account profile not available." unless the profile is the user's own, active, with an active organization), :51-54 (token profile changed, active profile and user payload returned).
Oval mapping (oval -> step):
Edit Profile Details -> step 2.4
Validate Profile Changes -> step 2.1
Change Password -> step 3.3
Validate Current Password -> step 3.1
View My Profiles -> step 4.1
Switch Organization Profile -> step 4.4
-->
