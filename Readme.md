# authentication_learning

assignments in auth_assignments.md

### Easy 1.

### Easy 2.

answer for 6. session Id used to identify a session entry in db, server and in a cookie from client side.# authentication_learning

### Easy 3.

Write a comment: what would happen if your JWT secret leaked and how would you recover?
Ans: if JWT_SECRET .env variable leaked then anyone with the secret can forge tokens and be a logged in user i would change the JWT_SECRET to a new secret and restart the server
efficetively logging out everyone from the app.

### Stretch Goals:

Add iat (issued-at) check to reject tokens issued before a certain timestamp (useful for "logout all devices")
also in case of a single user jwt token leaked.

Ans: make a new column "tokenValidAfter" and add Date.now()
then in authenticate do iat > value of db.toeknValidAfter column.
i,e only allow tokens created after tokenValidAfter.

iat: issued at.

### M 1.

Write a comment: why is the refresh token stored hashed? What attack does that defend against?
Ans: It protects against db leaks and stops the hacker from using the current refresh token to gain new access token, and forces them to guess the refresh token in the db before they can do anything meaningful with it and gives
the db owner enough time to reovke all tokens and re configure the db.

