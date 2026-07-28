# Security Policy

## Data Handling

The current application parses uploaded files in browser memory and has no application upload endpoint. Do not add telemetry, remote storage, or AI calls that transmit row data without explicit user consent and documentation.

Use synthetic datasets in issues, tests, and screenshots. Spreadsheet cells may contain sensitive values or formula-injection payloads; exports and future HTML rendering must treat every cell as untrusted input.

## Reporting

Report suspected vulnerabilities privately to [itsmbillah@gmail.com](mailto:itsmbillah@gmail.com). Do not attach real datasets or sensitive exports to public issues.
