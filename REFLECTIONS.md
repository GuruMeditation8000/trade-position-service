# Reflections

## Research and thinking

After reading the assignment in whole I took a break and started formulating a plan of action:
what tools should I use, what steps to break it down to, and to what depth I should dive into, so to speak.
Looking at the estimated effort time of 45 - 90 minutes gave me a good idea of what's expected.

I did google a bit regarding the financial parts, not because the terms mentioned were foreign to me
but just to get a refresher, especially for the math part, for some reason I thought the average
cost basis calculation was more complicated.

Reading the technical requirements I saw familiar things with one exception: the selection of ORMs.
I've only experience with Hibernate so naturally I fell into a rabbithole of youtube videos about 
Drizzle and Prisma. In the end I chose to go with Drizzle for no particular reason.

To finish off the research stage I read some Docker/compose documentation, I haven't touched
Docker since I played around with Let's encrypt quite some time ago.

### Thinking

Now I'm imagening a Docker file that copies in the source code for the service, and has a compile step
that runs in the container.
Postgres running in a separate container using whatever default pg docker image, then
connecting them up with docker compose, sharing plain-text (due to the scope of the assignment)
credentials via env, and exposing some ports. Drizzle will be used for DB seeding/migration scripts
(and of course to interface with the DB itself).
Throw in some Express routes in the service and you got the boiler plate stuff done.

The meat of the matter would be the calculation of the positions/pnl which should be done dynamically
from the trades. With the scope in mind I wont complicate it with snapshots or anything like that,
just iterate everything. I'll assume no shorting, no leverage, just buy/sell keep it simple.

The last important part would be the database scheme. Looking at the provided data I see an ID that
looks like a unique auto-increment primary key with some string prefix. Maybe I'll cut corners and have it as varchar.
"direction" looks like an enum to me, "quantity" to be int, or maybe bigint, how many trades can a person make?
As for "price".. I'll cut a big corner and use decimal. At all previous workplaces currency has been stored
in a custom way with int values. Rounding errors are not acceptable so floats are out of the question, but for 
this job it'll do. Finally the "date" is just a date, but as I've just learned, researching stuff, I might set 
the Drizzle "mode" for it to "string" for more flexible handling of it.


## Time to get started

### AI

Since AI use is expected I'll open Cursor, instead of turning to Jetbrains' IDE like I'm normally used to.
The plan is to do a oneshot prompt, short with some select snippets from the PDF, to get the boiler plate done
and continue from there... and what do I get? A seemingly fully functioning microservice. What a conundrum, do I keep it?
Looking at the estimate given, and the fact that I stil have work to do to complete the assignment I'll
keep it BUT I'll go through every file and change them to my liking. I hope that'll be acceptable.

### Structure

Before that, I had a project structure in mind so let me check I have that in place. First, the structuring of the source
folder. I see files organized into "db", "lib", "routes", "services". It's acceptable maybe the static data could've been
placed somewhere else. I want to see a Dockerfile for the service and a docker compose tying it and the DB together, I
see this. I expect the package.json to have the dependencies "drizzle", "express" and "pg". I see the addition of
"dotenv" and "zod". This is acceptable, they're small, sure the DB credentials could've just been copy-pasted for this
project, and the JSON schemas could've been done with just typescript.

The database schema looks exactly as corner-cut as I was thinking. The seeding/migrating part I have less experience
(regarding the specifics of Drizzle) but what I know from Hibernate (and the research on Drizzle I did earlier) it looks good, 
and I see the NPM commands are in place.
For the routes I'm expecting 3 Routers for the 4 routes, I see this.
I wont spend time on tsconfig, dockerignore etc. they just need to work.


## Retrospective

This was the first time I've done a code test since AI became a thing, it certainly is different but this is where the world
of development is headed I suppose.

As for the solution, yes a lot of corners were cut, for example the database schema:
An internal unique identifyer would probably be good, if for nothing else than idempotency. At the previous workplace
we used UUIDv4, that worked well. I would not choose an auto_incrementing ID however, it complicates managing databases
(migration, backup restore) and I remember the nightmare at another job where we needed to go from an int to a bigint
auto incrementing ID. I believe I mentioned the currency field already, basically it's always been (at previous jobs) 
a custom structure in code where the amount of decimals, and the value represented in them were stored separetaly 
in int, and that structure then stored in the DB.

And talking about the DB, here we're just reading all the rows for everything; calculations and the API output.
A real service would have something in place to reduce the load, like snapshots of state for the calculations, and
DB indexes. The "tradeDate" column might benefit from an index here.
The API is missing pagination.

Auth is also missing here, no separate storage of credentials, everything in plain text. This would ofcourse not be ok
in a real application.

To close up I have to confess I spent more than the 45-90min on this, granted a lot of it was just learning Drizzle and 
Prisma, just because I wanted to. I didn't have the luxury of using an ORM at the last Typescript job, it was the tech leads
opinion that ORMs just complicate stuff. I didn't mind really, handwriting SQL makes you encounter the nitty gritty
details that make you a better dev in the end.
I also spent an embarrasing amount of time learning (while using curl) that a single quote is not a valid string delimiter 
in Windows CMD, that was funny. That'll have to do.

EOF