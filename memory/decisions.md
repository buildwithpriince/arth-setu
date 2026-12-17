# Team decisions

*Prince edits this after the team agrees. Add new decisions at the bottom.*

| Date | Decision | Why |
|---|---|---|
| 16 Dec | Next.js for screens and server, no separate Python server | One language and one deployment |
| 16 Dec | Code calculates, AI only explains | The AI can't invent loan numbers |
| 16 Dec | WorldPop for people, OpenStreetMap for shops | The map can't count people |
| 16 Dec | Saved shop table for the whole district | Works for any village when Overpass fails |
| 16 Dec | Redis is optional and added last | Supabase already gives us the backup |
| 16 Dec | One-tap examples, no login | Easier for users, and we don't need to know who they are |
| 16 Dec | One memory file per person | Avoids merge conflicts |
| 16 Dec | Add a chatbot, built by Jeet | Users can ask about their own report in their own words |
| 16 Dec | Prince builds the screens; Jeet takes scheme comparison, examples and PDF | Balances the work |
| 17 Dec | New design in three screens: questions on `/`, then a report with "Your loan" and "Your area" tabs | A user starts at once, with no long page to read first |
| 17 Dec | The home page moves to `/about` | Judges can still see the whole product |
| 17 Dec | New look: cream paper, dark green, thin lines, small corners | It looks like a bank passbook, which users already know |
| 17 Dec | Six businesses: dairy, kirana, tailoring, flour mill, repairs and "other" | More users find their own business. The contract must change first |
| 17 Dec | Our village list while typing, and a button to search all of India | The free map search does not allow searching on every letter |
| 17 Dec | Keep our tools, words and web addresses. No score out of 100 | No new packages, and we have no honest way to work out a score |
