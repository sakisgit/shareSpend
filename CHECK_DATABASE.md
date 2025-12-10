# Database Schema Check for userName and nicknameUser

## Προβλήματα που εντοπίστηκαν:
- Τα `userName` και `nicknameUser` δεν φορτώνονται ή δεν αποθηκεύονται σωστά

## Αλλαγές που έγιναν:
1. ✅ Προστέθηκε λεπτομερές logging για debugging
2. ✅ Προστέθηκε error handling για missing columns
3. ✅ Βελτιώθηκε η αντιμετώπιση NULL values

## Τι να ελέγξεις:

### 1. Στο Console (Browser DevTools):
Ανοίξτε το Console και δείτε τα logs:
- `fetchGroupData: Raw data from DB:` - Τι επιστρέφει η βάση
- `upsertGroupData: Saving to DB:` - Τι αποθηκεύεται
- Αν βλέπετε: `Database columns may not exist` → Τα columns δεν υπάρχουν!

### 2. Στο Supabase Dashboard:

#### Ελέγξτε αν το table `group_data` έχει τα παρακάτω columns:

```sql
-- Ελέγξτε τη δομή του table
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'group_data';
```

**Αναμενόμενα columns:**
- `user_id` (UUID, PRIMARY KEY)
- `user_name` (TEXT ή VARCHAR, nullable)
- `nickname_user` (TEXT ή VARCHAR, nullable)
- `group_name` (TEXT ή VARCHAR, nullable)
- `active_users` (INTEGER)
- `total_group_expenses` (NUMERIC/DECIMAL)
- `total_paid` (NUMERIC/DECIMAL)
- `user_expenses` (NUMERIC/DECIMAL)
- `updated_at` (TIMESTAMP)

### 3. Αν τα columns δεν υπάρχουν, τρέξτε αυτό το migration:

```sql
-- Προσθήκη columns αν δεν υπάρχουν
ALTER TABLE group_data
ADD COLUMN IF NOT EXISTS user_name TEXT,
ADD COLUMN IF NOT EXISTS nickname_user TEXT;

-- Ελέγξτε αν προστέθηκαν
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'group_data'
AND column_name IN ('user_name', 'nickname_user');
```

### 4. Αν τα columns υπάρχουν αλλά είναι NULL:

Ελέγξτε τα υπάρχοντα δεδομένα:

```sql
SELECT 
  user_id,
  user_name,
  nickname_user,
  group_name,
  updated_at
FROM group_data
WHERE user_id = 'YOUR_USER_ID_HERE';
```

### 5. Δοκιμή αποθήκευσης:

Μετά από login, δοκιμάστε να:
1. Εισάγετε userName και nicknameUser
2. Πατήστε Save
3. Ελέγξτε τα logs στο console
4. Ελέγξτε στη βάση αν αποθηκεύτηκαν

## Debugging Steps:

1. **Ανοίξτε Browser Console**
2. **Κάντε login**
3. **Δείτε τα logs:**
   - `fetchGroupData: Raw data from DB:` - Τι έχει η βάση
   - Αν `user_name_is_null: true` → Η βάση έχει NULL
   - Αν `user_name_is_undefined: true` → Το column δεν υπάρχει
4. **Εισάγετε userName/nicknameUser**
5. **Δείτε τα logs:**
   - `upsertGroupData: Saving to DB:` - Τι αποθηκεύεται
   - `upsertGroupData: Successfully saved to DB. Returned data:` - Τι επέστρεψε

## Αν το πρόβλημα παραμένει:

1. Ελέγξτε αν υπάρχουν RLS (Row Level Security) policies που μπλοκάρουν το read/write
2. Ελέγξτε αν υπάρχουν timeout errors (θα φαίνονται στα logs)
3. Ελέγξτε αν το user_id είναι σωστό
4. Ελέγξτε τα network requests στο Network tab


