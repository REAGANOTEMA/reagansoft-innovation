# Security notes for this project handoff

- The supplied archive contained a live `.env` file. It has been excluded from this handoff archive.
- Rotate the database passwords and any AI/provider API keys that were present in the uploaded `.env` file. Update the hosting `.env` with the new values; do not commit or share it.
- Database connection settings now fail closed when required environment values are missing. They no longer fall back to embedded database passwords or silently target `localhost`.
- The uploaded `.env` was not used to expose or reproduce credentials in this deliverable.
- The PHP API now reports database failures rather than inventing service rows to conceal missing database records.
