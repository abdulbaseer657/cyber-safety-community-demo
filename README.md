# Community Cyber Safety Lab

An interactive Next.js presentation for demonstrating common scams to a US community audience. Each scenario includes:

- an audience-only experience that follows the victim's screen
- a behind-the-scenes replay with warning signs redlined
- a documented real-world pattern linked to an official source
- shareable URLs for individual scenarios, modes, and scenes

## Scenarios

1. Fake USPS redelivery text
2. Social media account takeover
3. Fake Chase fraud alert
4. "New phone" emergency text and Zelle payment
5. Fake Microsoft support alert
6. Free Robux Android malware download

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

For a production build:

```bash
npm run build
npm start
```

## Shareable routes

The interface updates the URL as the presenter navigates. Examples:

```text
/?scenario=social
/?scenario=social&mode=audience&scene=1
/?scenario=social&mode=analysis&scene=4
```

## Safety boundary

This is a UI-only educational simulation. It has no credential collection, malware, payment processing, attacker backend, or data exfiltration. Names, phone numbers, fake domains, credentials, transactions, and downloads shown in the simulations are synthetic. Recognizable company names are used only to teach impersonation and namesquatting warning signs.

Official references are linked inside each scenario, including guidance from the U.S. Postal Inspection Service, Federal Trade Commission, Microsoft, and Google.
