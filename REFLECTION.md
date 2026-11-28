# Week 1 Reflection

1. What is the difference between building a UI imperatively (plain DOM code) and declaratively (React)?
   Imperative programming requires writing step-by-step instructions telling the browser _how_ to update the DOM elements manually. Declarative programming (React) involves describing _what_ the UI should look like for the current state, and React automatically handles the DOM updates when the state changes.

2. Why must a component name start with a capital letter?
   React treats lowercase tag names as standard HTML elements (like `<div>` or `<p>`). Capitalized names signal to JSX that it is a custom React component so React knows to render it properly.

3. What does a fragment <>...</> do, and why not just use a <div>?
   A fragment lets you group multiple sibling elements together without adding an extra node to the DOM tree. Using a `<div>` adds an unnecessary HTML wrapper element that can accidentally disrupt CSS layouts like Flexbox or Grid.

4. Name one benefit of splitting the UI into small components.
   It improves code reusability and maintainability, making it much easier to isolate bugs, test specific features, and collaborate on code.

## Week 7

### 1. Menu rule explanation

In `firestore.rules`, `match /menu/{itemId}` allows anyone to read (`allow read: if true;`), while `allow write: if isAdmin() || (signedIn() && vendorOwner(vendorId) == request.auth.uid);` restricts creates, updates, and deletes to signed-in admins or the vendor whose `ownerUid` matches `request.auth.uid` on that shop. Anyone who is not signed in, or who is signed in as a regular student or a different vendor owner, fails both branches of the `||` condition and is denied. That stops unauthorized users from tampering with menu prices, availability, or daily special fields even if they call Firestore directly from the browser console.

### 2. Who can read and write each collection

For `users/{uid}`, the user themselves or an admin can read, a new signed-in user can create their own profile with role `'student'`, an admin can update any profile while a user can update their own profile without changing `role`, and only an admin can delete. For `vendors/{vendorId}`, approved shops are readable publicly while unapproved ones are readable by the owner or admin, an admin or owner can create an unapproved shop for themselves, an admin or owner can update without changing `approved` or `ownerUid` (unless admin), and only an admin can delete. For `menu/{itemId}`, anyone can read, and only an admin or the vendor owner can write. For `orders/{orderId}`, the ordering student, the matching `vendorOwnerUid`, or an admin can read, while writes are locked down by the order rules for creating orders, updating status as the vendor, and editing/cancelling only while `Received`.

### 3. Why hiding buttons in React isn't enough

Hiding buttons or guarding routes with `RoleRoute` only changes what shows up in the React UI and does not stop direct API calls to Firestore. A student can open browser DevTools or run Firebase SDK calls directly against the database to send an `updateDoc` changing a menu item's price or `specialEndsAt`. Firestore Security Rules enforce authorisation on Google's servers for every request, rejecting unauthorized writes with `permission-denied` regardless of what the frontend hides.
