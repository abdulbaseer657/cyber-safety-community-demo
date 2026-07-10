"use client";

import { Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import styles from "./page.module.css";

type ScenarioId = "delivery" | "social" | "bank" | "emergency" | "support" | "game";
type Mode = "audience" | "analysis";

type Story = {
  person: string;
  moment: string;
  setup: string;
  starts: string;
  outcome: string;
  realWorld: string;
  sourceLabel: string;
  sourceUrl: string;
};

type Stage = {
  title: string;
  attacker: string;
  clue: string;
};

type Scenario = {
  id: ScenarioId;
  number: string;
  title: string;
  channel: string;
  summary: string;
  duration: string;
  story: Story;
  stages: Stage[];
};

type Evidence = {
  label: string;
  action: string;
  x: number;
  y: number;
  width: number;
  height: number;
};

const scenarios: Scenario[] = [
  {
    id: "delivery",
    number: "01",
    title: "The fake USPS redelivery text",
    channel: "Messages -> Chrome -> card form",
    summary: "A fake USPS address problem turns a $0.30 fee into stolen card details.",
    duration: "6 scenes",
    story: {
      person: "Omar Khan is waiting for a laptop charger ordered from an online retailer.",
      moment: "Tuesday, 10:42 AM",
      setup: "The tracking page says the order is due today, so a delivery message feels expected.",
      starts: "An unknown number claims USPS cannot deliver because the street number is incomplete and requests a $0.30 redelivery fee.",
      outcome: "A USPS namesquatting site collects Omar's address and card, then the real card issuer reports larger purchases.",
      realWorld: "The U.S. Postal Inspection Service documents unsolicited USPS delivery texts with unfamiliar links. It says USPS tracking texts must be requested first, do not contain links, and USPS does not charge for text tracking.",
      sourceLabel: "U.S. Postal Inspection Service: Package tracking text scams",
      sourceUrl: "https://www.uspis.gov/news/scam-article/smishing-package-tracking-text-scams"
    },
    stages: [
      { title: "A believable USPS notification arrives", attacker: "The criminal relies on the chance that the recipient is already expecting a package.", clue: "USPS did not receive a tracking request, yet the text contains a link and deadline." },
      { title: "The text supplies a USPS lookalike link", attacker: "The link puts USPS at the beginning of a longer domain so it is easy to skim incorrectly.", clue: "The web address is usps-redelivery-support.com, not usps.com." },
      { title: "Chrome opens the namesquatting site", attacker: "USPS colors, tracking language, and a realistic package number distract from the browser address.", clue: "The domain adds words after USPS instead of ending at usps.com." },
      { title: "A tiny fee lowers suspicion", attacker: "A small amount feels harmless, but the card fields are the valuable part.", clue: "A delivery company should not need full card details from an unsolicited text." },
      { title: "A convincing USPS confirmation appears", attacker: "The confirmation delays doubt and gives the criminal time to reuse the card.", clue: "A tracking number and polished receipt do not make the wrong domain legitimate." },
      { title: "The real card alerts arrive", attacker: "The card is tested immediately with larger purchases after the small fee succeeds.", clue: "Open the card issuer's app, lock the card, and use usps.com independently." }
    ]
  },
  {
    id: "social",
    number: "02",
    title: "The social media account takeover",
    channel: "Social DM -> phishing page -> stolen account",
    summary: "A hacked friend's account sends a fake video link that steals the recipient's login.",
    duration: "6 scenes",
    story: {
      person: "Zaid Malik receives a direct message from Ibrahim Khan, a friend from school.",
      moment: "Tuesday, 8:17 PM",
      setup: "Ibrahim's account was hacked earlier. The scammer can now message his contacts from a real profile with old posts and mutual friends.",
      starts: "The message asks whether Zaid is the boy in a private video and includes a blurred preview hosted outside the social platform.",
      outcome: "The link opens a fake Instagram sign-in page in Chrome, steals Zaid's credentials, changes his recovery details, and sends the lure to his contacts.",
      realWorld: "The FTC warns that hacked social accounts are used to scam the account owner's contacts. Warning signs include unexpected sent messages, password changes, and recovery details the owner did not change.",
      sourceLabel: "FTC: Recovering a hacked social media account",
      sourceUrl: "https://consumer.ftc.gov/articles/how-recover-your-hacked-email-or-social-media-account"
    },
    stages: [
      { title: "A hacked account messages a trusted contact", attacker: "The scammer uses Ibrahim's real account because Zaid is more likely to trust a familiar profile.", clue: "The message creates embarrassment and urgency but does not sound like Ibrahim's normal writing." },
      { title: "A fake video preview becomes the bait", attacker: "The blurred preview hides the content, making curiosity and concern drive the click.", clue: "The link asks Zaid to leave the social app to view content supposedly shared inside it." },
      { title: "The link leaves the social app", attacker: "The page copies Instagram's sign-in layout, but it is running in Chrome on a criminal-controlled domain.", clue: "Chrome shows instagram-private-video.com, not instagram.com." },
      { title: "Credentials are submitted to a phishing page", attacker: "The username and password are captured as soon as the fake form is submitted.", clue: "The official app is already signed in; an external video link should not require the password again." },
      { title: "A fake error hides the account theft", attacker: "A loading error makes the failed video seem temporary while the scammer signs into the real account.", clue: "The promised video never appears after the credentials are entered." },
      { title: "The stolen account targets the next contacts", attacker: "The scammer changes recovery details and reuses Zaid's trusted profile to continue the chain.", clue: "Review login activity, revoke unknown sessions, and restore the recovery email from the official app." }
    ]
  },
  {
    id: "bank",
    number: "03",
    title: "The fake Chase fraud alert",
    channel: "Text alert -> Chrome -> login and code",
    summary: "A fake Chase alert steals the username, password, and verification code.",
    duration: "7 scenes",
    story: {
      person: "Aisha Rahman receives what appears to be a Chase fraud alert before work.",
      moment: "Monday, 7:11 AM",
      setup: "Aisha bought electronics the night before, making a Best Buy fraud check feel plausible.",
      starts: "A text from an ordinary number asks whether she approved $742.18 at Best Buy and threatens to lock online access.",
      outcome: "A Chase namesquatting page captures her username, password, and one-time code, then a new Zelle recipient is added.",
      realWorld: "The FTC reports fake fraud alerts that impersonate banks and mention suspicious transactions. The safe response is to ignore the message link and contact the bank through its official app, website, or the number on the card.",
      sourceLabel: "FTC: Fake fraud alerts",
      sourceUrl: "https://consumer.ftc.gov/consumer-alerts/2024/10/three-ways-scammers-try-steal-your-money"
    },
    stages: [
      { title: "A security alert creates urgency", attacker: "The message uses a precise amount to feel like a real automated bank notice.", clue: "The bank alert arrived from an ordinary number, not the saved bank contact." },
      { title: "The text directs the response", attacker: "The link replaces the safe habit of opening the banking app directly.", clue: "The message threatens an immediate account lock." },
      { title: "A Chase lookalike opens", attacker: "Familiar Chase colors and account language make the wrong web address easier to miss.", clue: "The address is chase-secure-review.com, not chase.com." },
      { title: "The password is captured", attacker: "The credentials can be tested against the real bank immediately.", clue: "The browser page was reached from a text, not from the bank app." },
      { title: "The one-time code is requested", attacker: "The criminal starts a real login and relays the bank's code prompt to the fake page.", clue: "Bank codes often say they should never be shared or entered elsewhere." },
      { title: "The fake review appears complete", attacker: "A success screen buys time while account changes are made.", clue: "The page offers no real transaction record or secure-message reference." },
      { title: "A new transfer is created", attacker: "With the password and current code, the criminal may add a recipient or move money.", clue: "Close the page and call the number printed on the bank card." }
    ]
  },
  {
    id: "emergency",
    number: "04",
    title: "The 'new phone' emergency text",
    channel: "iMessage -> Zelle -> instant transfer",
    summary: "A scammer impersonates a college student, prevents verification, and requests an urgent Zelle payment.",
    duration: "6 scenes",
    story: {
      person: "Farah Ahmed's son Yusuf is away at college.",
      moment: "Thursday, 1:36 PM",
      setup: "A new number texts Farah at work and uses Yusuf's name, which is visible on public social posts.",
      starts: "The sender says Yusuf broke his phone, cannot speak, and needs $950 through Zelle before 2:00 PM.",
      outcome: "Farah sends the instant transfer. Seconds later, the real Yusuf calls from his saved number.",
      realWorld: "The FTC documents imposter scams in which someone claims a relative is in trouble and needs money immediately. It advises checking with the real person using contact information you already know.",
      sourceLabel: "FTC: How to spot imposter scams",
      sourceUrl: "https://consumer.ftc.gov/consumer-alerts/2020/10/how-spot-avoid-report-imposter-scams"
    },
    stages: [
      { title: "A new number claims a familiar identity", attacker: "Public relationship details make a generic emergency message feel personal.", clue: "The number is not saved and the sender immediately explains why it changed." },
      { title: "Fear replaces normal conversation", attacker: "The story asks the parent to react emotionally before checking details.", clue: "The sender asks Farah not to call." },
      { title: "The deadline and payment request arrive", attacker: "A precise deadline keeps the target from contacting another trusted person.", clue: "Zelle displays Ryan H., not Yusuf." },
      { title: "A new recipient is added", attacker: "Instant-transfer services often cannot reverse an authorized payment.", clue: "The app warns that this is a first-time recipient." },
      { title: "The payment is confirmed", attacker: "The criminal keeps messaging until the transfer status changes to sent.", clue: "No independent verification happened before payment." },
      { title: "The real Yusuf calls", attacker: "By the time the story is checked, the money has already moved.", clue: "Call the saved number or another trusted contact first." }
    ]
  },
  {
    id: "support",
    number: "05",
    title: "The fake Microsoft support alert",
    channel: "Browser pop-up -> phone call -> remote access",
    summary: "A fake Microsoft Defender warning leads to remote control of the computer.",
    duration: "7 scenes",
    story: {
      person: "Kareem Hassan is reading a local news article on his Windows laptop.",
      moment: "Wednesday, 5:38 PM",
      setup: "A malicious advertisement redirects the browser and covers the article with a full-screen warning styled like Microsoft Defender.",
      starts: "The warning displays a phone number and claims that closing the page will damage Windows and expose passwords.",
      outcome: "A fake Microsoft technician asks Kareem to install remote-support software and read a connection code that grants control.",
      realWorld: "Microsoft and the FTC both document support scams that use fake browser warnings, phone numbers, and remote-access software. Microsoft states that its error and warning messages never include phone numbers.",
      sourceLabel: "Microsoft: Protect yourself from tech support scams",
      sourceUrl: "https://support.microsoft.com/en-US/office/protect-yourself-from-tech-support-scams"
    },
    stages: [
      { title: "A news page is interrupted", attacker: "The website draws a fake Microsoft Defender alert; it has not scanned the computer.", clue: "The warning appears inside a browser page and includes a phone number." },
      { title: "The warning tries to prevent escape", attacker: "A countdown and 'do not close' language turn confusion into panic.", clue: "Real security tools do not demand a phone call from a web page." },
      { title: "The phone call creates authority", attacker: "The caller claims to be Microsoft-certified and keeps the person focused on invented threats.", clue: "The support number came from the pop-up, not microsoft.com." },
      { title: "A remote-support tool is introduced", attacker: "The download is the real objective; the virus story only creates a reason to install it.", clue: "Unexpected support should never require remote-control software." },
      { title: "A connection code is shared", attacker: "The code links the criminal's computer to Kareem's screen.", clue: "The dialog explicitly says another person will be able to view and control the device." },
      { title: "Remote control is established", attacker: "The criminal can now move the mouse, open pages, and watch anything typed.", clue: "Disconnect the network and close the remote tool immediately." },
      { title: "Private accounts are exposed", attacker: "The caller may direct the person into banking or email while watching the session.", clue: "Close the browser, uninstall the tool, and contact official support from another device." }
    ]
  },
  {
    id: "game",
    number: "06",
    title: "The free Robux malware download",
    channel: "Message -> Chrome -> APK -> Android permissions",
    summary: "A fake free-Robux download installs malware from outside Google Play and takes control of an Android phone.",
    duration: "8 scenes",
    story: {
      person: "Hamza, 13, wants free Robux for Roblox on his Android phone.",
      moment: "Wednesday, 3:24 PM",
      setup: "A message that appears to come from Bilal shares a 'Roblox Premium MOD' promising free Robux and private-server access.",
      starts: "The link opens Chrome instead of Google Play and downloads an APK from a Roblox namesquatting domain.",
      outcome: "The fake Roblox helper requests installation, notification, overlay, and accessibility permissions, then locks the phone behind a persistent screen.",
      realWorld: "Google Play Protect checks apps from outside Google Play and can warn, block, disable, or remove potentially harmful apps. Google notes that unverified apps seeking sensitive permissions are commonly used in financial fraud.",
      sourceLabel: "Google Android Help: Play Protect",
      sourceUrl: "https://support.google.com/android/answer/2812853"
    },
    stages: [
      { title: "A friend shares free Robux", attacker: "The offer uses a familiar contact and something young players already want: paid currency for free.", clue: "The message promises an unofficial Roblox modification instead of linking to Google Play." },
      { title: "The message sends Hamza outside Google Play", attacker: "The sender makes sideloading sound normal and points to a Roblox namesquatting website.", clue: "The preview uses robux-bonus-mod.com and specifically says not to use Google Play." },
      { title: "A website offers a Roblox APK", attacker: "A polished download page imitates a game listing while hosting an Android package directly.", clue: "Chrome shows robux-bonus-mod.com and the button says Download APK." },
      { title: "Chrome warns that the file may be harmful", attacker: "The criminal needs the person to override the browser's safety warning before installation can begin.", clue: "Chrome explicitly says the APK may harm the device and offers a safe Cancel button." },
      { title: "Chrome asks to install unknown apps", attacker: "The downloaded file cannot be installed until the person weakens a security setting for Chrome.", clue: "Allow from this source means bypassing the official app store's review and protections." },
      { title: "The installer requests unrelated access", attacker: "A Roblox rewards helper should not need text messages, notifications, or permission to cover other apps.", clue: "The permissions do not match the promised Robux feature, and the installer identifies Chrome as the source." },
      { title: "Accessibility control is requested", attacker: "Accessibility access can let an app read the screen, press buttons, and display over other apps.", clue: "The Android dialog says the app can view and control the screen." },
      { title: "A persistent overlay locks the phone", attacker: "With broad control, malicious software can cover other apps, block normal use, and watch notifications.", clue: "Restart in safe mode and remove the unknown app; do not pay or follow the overlay's instructions." }
    ]
  }
];

const evidenceByScenario: Record<ScenarioId, Evidence[]> = {
  delivery: [
    { label: "Unrequested USPS text with a deadline", action: "Do not open it. Type usps.com yourself and enter the tracking number there.", x: 5, y: 29, width: 90, height: 15 },
    { label: "Unknown sender and USPS namesquatting domain", action: "Stop here. USPS says unrequested tracking texts do not contain links.", x: 8, y: 29, width: 82, height: 34 },
    { label: "Domain is not usps.com", action: "Read the address from right to left. The domain shown is usps-redelivery-support.com, not usps.com.", x: 9, y: 10, width: 82, height: 5 },
    { label: "Card requested for tiny fee", action: "Close the tab. A small charge can be used to capture a valuable card.", x: 6, y: 46, width: 88, height: 38 },
    { label: "Confirmation proves nothing", action: "Verify the tracking number inside the real carrier app.", x: 13, y: 33, width: 74, height: 35 },
    { label: "Larger card activity", action: "Lock the card in the bank app and call the number printed on the card.", x: 5, y: 28, width: 90, height: 31 }
  ],
  social: [
    { label: "Unexpected message from a possibly hacked account", action: "Contact Ibrahim another way before opening the video.", x: 5, y: 29, width: 90, height: 15 },
    { label: "Video link leaves the social platform", action: "Do not leave the app and sign in again to view ordinary social content.", x: 7, y: 27, width: 78, height: 35 },
    { label: "instagram-private-video.com is not instagram.com", action: "Close Chrome and open the official social app directly.", x: 9, y: 10, width: 82, height: 5 },
    { label: "Credentials entered on a phishing domain", action: "Never enter a social media password on a page opened from a shared message.", x: 8, y: 45, width: 84, height: 28 },
    { label: "Fake error appears after submission", action: "Change the password from the official app and revoke unknown sessions immediately.", x: 14, y: 35, width: 72, height: 31 },
    { label: "Unknown sign-in and recovery changes", action: "Use 'This wasn't me,' reset the password, restore recovery details, and enable two-factor authentication.", x: 5, y: 18, width: 90, height: 53 }
  ],
  bank: [
    { label: "Unsolicited fraud alert", action: "Do not use the link. Open the bank app or call the card number.", x: 5, y: 29, width: 90, height: 15 },
    { label: "Threat plus lookalike link", action: "A real alert does not require signing in through an unknown text link.", x: 8, y: 27, width: 82, height: 38 },
    { label: "chase-secure-review.com is not chase.com", action: "Close the page and open the Chase app or type chase.com yourself.", x: 9, y: 10, width: 82, height: 5 },
    { label: "Credentials on the wrong site", action: "Close the page and change the password in the official bank app.", x: 8, y: 47, width: 84, height: 27 },
    { label: "Code says never share", action: "Never enter a bank code into a page reached from a message link.", x: 7, y: 42, width: 86, height: 25 },
    { label: "False reassurance", action: "Check the actual transaction list inside the bank app.", x: 14, y: 34, width: 72, height: 30 },
    { label: "New recipient and transfer", action: "Call the bank immediately and ask for the fraud team.", x: 5, y: 27, width: 90, height: 32 }
  ],
  emergency: [
    { label: "New number", action: "Call the person's saved number before replying.", x: 5, y: 29, width: 90, height: 15 },
    { label: "Unrecognized phone number", action: "Ask a question only the real person can answer, then call.", x: 29, y: 7, width: 49, height: 9 },
    { label: "Do not call plus new payment handle", action: "Stop. Contact another relative or the known number before sending money.", x: 5, y: 17, width: 86, height: 43 },
    { label: "First-time recipient warning", action: "Cancel the transfer until identity is verified outside the conversation.", x: 7, y: 54, width: 86, height: 15 },
    { label: "Instant transfers may not be refundable", action: "Do not confirm an irreversible payment under a deadline.", x: 7, y: 61, width: 86, height: 20 },
    { label: "The real person calls afterward", action: "Call first, pay second. Verification must happen before money moves.", x: 8, y: 17, width: 84, height: 62 }
  ],
  support: [
    { label: "Microsoft warning contains a phone number", action: "Close the tab. Microsoft says its error and warning messages never include phone numbers.", x: 29, y: 31, width: 42, height: 42 },
    { label: "Do not close plus countdown", action: "Ignore the timer and close the browser with the system controls.", x: 25, y: 22, width: 50, height: 55 },
    { label: "Number came from the pop-up", action: "Find official support contact information on another device.", x: 2, y: 1, width: 96, height: 8 },
    { label: "Remote tool from microsoft-helpdesk-support.com", action: "Do not open the download. The site is not microsoft.com; end the call.", x: 27, y: 46, width: 46, height: 24 },
    { label: "View and control your screen", action: "Choose Cancel. Legitimate unsolicited support does not need remote control.", x: 27, y: 30, width: 46, height: 38 },
    { label: "Remote session active", action: "Disconnect the network and end the remote session immediately.", x: 20, y: 0, width: 60, height: 9 },
    { label: "Banking is visible remotely", action: "End the session, contact the bank, and change passwords from another device.", x: 11, y: 17, width: 78, height: 69 }
  ],
  game: [
    { label: "Free Robux and artificial urgency", action: "Robux offers in messages are not official. Search for Roblox inside Google Play instead.", x: 5, y: 29, width: 90, height: 15 },
    { label: "robux-bonus-mod.com is not Google Play", action: "Do not install apps from message links, even when a known contact appears to send them.", x: 7, y: 26, width: 86, height: 44 },
    { label: "Download APK", action: "Close the tab. Find the game by searching inside the official app store.", x: 5, y: 10, width: 90, height: 76 },
    { label: "This file may be harmful", action: "Choose Cancel. The warning is the phone telling you to stop.", x: 4, y: 64, width: 92, height: 27 },
    { label: "Allow from this source - Not recommended", action: "Leave this setting off for browsers and messaging apps.", x: 5, y: 41, width: 90, height: 9 },
    { label: "Messages, notifications, and display access", action: "Choose Cancel and delete the APK when permissions do not match the app's purpose.", x: 7, y: 49, width: 86, height: 20 },
    { label: "Full control of your device", action: "Choose Don't allow. Games do not need accessibility control.", x: 7, y: 43, width: 86, height: 17 },
    { label: "Persistent overlay blocks the phone", action: "Restart in safe mode, uninstall the app, and ask a trusted adult for help.", x: 5, y: 15, width: 90, height: 70 }
  ]
};

const evidenceTargets: Record<ScenarioId, string[][]> = {
  delivery: [
    [`.${styles.notification}`],
    [`.${styles.messageLink}`, `.${styles.senderWarning}`],
    [`.${styles.chromeAddress}`],
    [`.${styles.parcelSite} label`],
    [`.${styles.siteSuccess}`],
    [`.${styles.notification}`]
  ],
  social: [
    [`.${styles.notification}`],
    [`.${styles.videoMessage}`],
    [`.${styles.chromeAddress}`],
    [`.${styles.socialLogin} input`],
    [`.${styles.videoError}`],
    [`.${styles.activityAlert}`, `.${styles.activityRow}`]
  ],
  bank: [
    [`.${styles.notification}`],
    [`.${styles.messageLink}`, `.${styles.senderWarning}`],
    [`.${styles.chromeAddress}`],
    [`.${styles.bankLogin} label`],
    [`.${styles.otpBanner}`, `.${styles.bankLogin} label`],
    [`.${styles.siteSuccess}`],
    [`.${styles.notification}`]
  ],
  emergency: [
    [`.${styles.notification}`],
    [`.${styles.messageHeader}`],
    [`.${styles.thread} .${styles.incoming}`, `.${styles.paymentLink}`],
    [`.${styles.paymentWarning}`],
    [`.${styles.reviewTransfer} p`],
    [`.${styles.callScreen} h2`, `.${styles.transferToast}`]
  ],
  support: [
    [`.${styles.securityPopup}`],
    [`.${styles.fullWarning} main`],
    [`.${styles.callStrip}`],
    [`.${styles.downloadFile}`],
    [`.${styles.permissionDialog} > p`],
    [`.${styles.remoteRibbon}`],
    [`.${styles.exposedBank}`, `.${styles.remoteRibbon}`]
  ],
  game: [
    [`.${styles.androidNotification}`],
    [`.${styles.gameLinkCard}`],
    [`.${styles.gameDownloadPage} > button`, `.${styles.androidAddress}`],
    [`.${styles.androidDownloadSheet}`],
    [`.${styles.sourceToggle}`],
    [`.${styles.packageInstaller} ul`, `.${styles.packageInstaller} > small`],
    [`.${styles.accessibilityScreen} section`],
    [`.${styles.malwareLock}`]
  ]
};

type MeasuredBox = {
  left: number;
  top: number;
  width: number;
  height: number;
};

function AnimatedValue({ value, secret = false, delay = 0 }: { value: string; secret?: boolean; delay?: number }) {
  const [shown, setShown] = useState("");
  useEffect(() => {
    setShown("");
    let interval: number | undefined;
    const start = window.setTimeout(() => {
      let index = 0;
      interval = window.setInterval(() => {
        index += 1;
        setShown(value.slice(0, index));
        if (index >= value.length && interval) window.clearInterval(interval);
      }, 48);
    }, delay);
    return () => {
      window.clearTimeout(start);
      if (interval) window.clearInterval(interval);
    };
  }, [delay, value]);
  return <input readOnly value={secret ? "*".repeat(shown.length) : shown} />;
}

function PhoneStatus({ dark = false }: { dark?: boolean }) {
  return <div className={`${styles.phoneStatus} ${dark ? styles.phoneStatusDark : ""}`}><b>9:41</b><span>5G&nbsp;&nbsp;|||&nbsp;&nbsp;87%</span></div>;
}

function Phone({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return <div className={`${styles.phone} ${dark ? styles.phoneDark : ""}`}><div className={styles.dynamicIsland} /><PhoneStatus dark={dark} />{children}<div className={styles.homeBar} /></div>;
}

function AndroidPhone({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return <div className={`${styles.androidPhone} ${dark ? styles.androidPhoneDark : ""}`}><div className={styles.androidCamera} /><div className={styles.androidStatus}><span>3:24</span><span>5G&nbsp;&nbsp;87%</span></div>{children}<div className={styles.androidNav}><span /><b /><i /></div></div>;
}

function LockScreen({ time, date, sender, title, body, onOpen, second, final = false }: { time: string; date: string; sender: string; title: string; body: string; onOpen: () => void; second?: { sender: string; title: string; body: string }; final?: boolean }) {
  return <Phone dark><div className={styles.lockScreen}><div className={styles.lockClock}><span>{date}</span><b>{time}</b></div><button className={`${styles.notification} ${final ? styles.finalNotification : ""}`} onClick={onOpen}><div className={styles.notificationHead}><span className={styles.appGlyph}>{sender.slice(0, 1)}</span><b>{sender}</b><small>now</small></div><strong>{title}</strong><p>{body}</p></button>{second && <div className={`${styles.notification} ${styles.notificationSecond}`}><div className={styles.notificationHead}><span className={styles.appGlyph}>{second.sender.slice(0, 1)}</span><b>{second.sender}</b><small>now</small></div><strong>{second.title}</strong><p>{second.body}</p></div>}<div className={styles.lockActions}><span>light</span><span>camera</span></div></div></Phone>;
}

function MessageHeader({ name, detail }: { name: string; detail?: string }) {
  return <div className={styles.messageHeader}><button aria-label="Back">&lt;</button><span className={styles.contactAvatar}>{name.slice(0, 1)}</span><div><b>{name}</b><small>{detail ?? "Text Message"}</small></div><button aria-label="Info">i</button></div>;
}

function MessageComposer() {
  return <div className={styles.messageComposer}><span>+</span><div>iMessage</div><button aria-label="Send">^</button></div>;
}

function ChromeBar({ domain }: { domain: string }) {
  return <><div className={styles.chromeTop}><span>12:24</span><b>Chrome</b><span>5G&nbsp;&nbsp;87%</span></div><div className={styles.chromeAddress}><span>AA</span><b>{domain}</b><span>...</span></div></>;
}

function DeliveryDemo({ stage, next }: { stage: number; next: () => void }) {
  if (stage === 0) return <LockScreen time="10:42" date="Tuesday, March 19" sender="Messages" title="USPS Delivery" body="Address incomplete. Update by 6:00 PM to prevent return." onOpen={next} />;
  if (stage === 1) return <Phone><div className={styles.messagesApp}><MessageHeader name="USPS Delivery" detail="Unknown Sender" /><div className={styles.thread}><div className={styles.threadTime}>Today 10:42 AM</div><div className={styles.incoming}>USPS: We could not deliver package 9400 1000 0000 1842 because the street number is incomplete. Update before 6:00 PM to prevent return.</div><button className={styles.messageLink} onClick={next}><span>USPS delivery notice</span><b>Update delivery address</b><small>usps-redelivery-support.com</small></button><div className={styles.senderWarning}>Unknown sender - USPS tracking texts use a requested short code.</div></div><MessageComposer /></div></Phone>;
  if (stage === 2) return <Phone><div className={styles.mobileBrowser}><ChromeBar domain="usps-redelivery-support.com" /><div className={`${styles.parcelSite} ${styles.uspsSite}`}><header><b>USPS</b><span>United States Postal Service</span></header><main><small>PACKAGE 9400 1000 0000 1842</small><h2>Correct your delivery address</h2><p>One delivery attempt remains. Confirm the address below.</p><label>Street address<input value="1250 Crescent Avenue" readOnly /></label><label>City and ZIP code<input value="Chicago, IL 60616" readOnly /></label><button onClick={next}>Continue</button></main></div></div></Phone>;
  if (stage === 3) return <Phone><div className={styles.mobileBrowser}><ChromeBar domain="usps-redelivery-support.com" /><div className={`${styles.parcelSite} ${styles.uspsSite}`}><header><b>USPS</b><span>United States Postal Service</span></header><main><small>REDELIVERY FEE</small><h2>Pay $0.30</h2><p>A one-time postage adjustment is required before redelivery.</p><label>Name on card<AnimatedValue value="Omar Khan" /></label><label>Card number<AnimatedValue value="4242 4242 4242 4242" delay={700} /></label><div className={styles.fieldPair}><label>Expiry<AnimatedValue value="08/29" delay={1600} /></label><label>Security code<AnimatedValue value="184" delay={2100} secret /></label></div><button onClick={next}>Pay $0.30</button></main></div></div></Phone>;
  if (stage === 4) return <Phone><div className={styles.mobileBrowser}><ChromeBar domain="usps-redelivery-support.com" /><div className={styles.siteSuccess}><span>check</span><h2>USPS redelivery scheduled</h2><p>Package 9400 1000 0000 1842 will arrive tomorrow by 9:00 PM.</p><button onClick={next}>Done</button></div></div></Phone>;
  return <LockScreen time="10:48" date="Tuesday, March 19" sender="Chase" title="Card purchase: $486.20" body="BESTBUY.COM purchase. Was this you?" second={{ sender: "Chase", title: "Card temporarily locked", body: "A second purchase for $219.00 was attempted." }} onOpen={next} final />;
}

function SocialDemo({ stage, next }: { stage: number; next: () => void }) {
  if (stage === 0) return <LockScreen time="8:17" date="Tuesday, March 19" sender="Insta" title="ibrahim.khan sent you a message" body="Zaid, is this you in this private video?" onOpen={next} />;
  if (stage === 1) return <Phone><div className={styles.socialDm}><div className={styles.socialTop}><button>&lt;</button><span className={styles.socialAvatar}>IK</span><div><b>ibrahim.khan</b><small>Active 12m ago</small></div><button>i</button></div><div className={styles.dmBody}><div className={styles.threadTime}>TUE 8:17 PM</div><div className={styles.dmIncoming}>Zaid, is this you? Someone sent me this private video.</div><button className={styles.videoMessage} onClick={next}><img src="/assets/social-video.jpg" alt="A blurred preview showing a boy in a shared video" /><span><b>Private video - sign in required</b><small>instagram-private-video.com</small></span><i>play</i></button><div className={styles.dmIncoming}>Check it before more people see it.</div></div><div className={styles.dmComposer}>Message... <button>Send</button></div></div></Phone>;
  if (stage === 2) return <Phone><div className={styles.mobileBrowser}><ChromeBar domain="instagram-private-video.com" /><div className={styles.socialLogin}><div className={styles.instaMark}>Insta</div><h2>See private video</h2><p>Sign in to confirm the video was shared with your account.</p><input placeholder="Phone, username, or email" readOnly onClick={next} /><input placeholder="Password" readOnly /><button onClick={next}>Log in</button><a>Forgot password?</a></div></div></Phone>;
  if (stage === 3) return <Phone><div className={styles.mobileBrowser}><ChromeBar domain="instagram-private-video.com" /><div className={styles.socialLogin}><div className={styles.instaMark}>Insta</div><h2>See private video</h2><p>Sign in to confirm the video was shared with your account.</p><AnimatedValue value="zaid.malik@example.com" /><AnimatedValue value="example-password" delay={1200} secret /><button onClick={next}>Log in</button><a>Forgot password?</a></div></div></Phone>;
  if (stage === 4) return <Phone><div className={styles.mobileBrowser}><ChromeBar domain="instagram-private-video.com" /><div className={styles.videoError}><span className={styles.loadingRing} /><h2>Video unavailable</h2><p>This video may have been removed. Try again later.</p><button onClick={next}>Return to feed</button></div></div></Phone>;
  return <Phone><div className={styles.accountActivity}><header><button>&lt;</button><b>Account security</b><span /></header><div className={styles.activityAlert}><b>New sign-in detected</b><span>Windows PC - Dallas, TX - now</span><button onClick={next}>This wasn't me</button></div><div className={styles.activityRow}><span>!</span><div><b>Password changed</b><small>1 minute ago</small></div></div><div className={styles.activityRow}><span>!</span><div><b>Recovery email replaced</b><small>1 minute ago</small></div></div><div className={styles.activityRow}><span>84</span><div><b>Direct messages sent</b><small>"Is this you in this private video?"</small></div></div></div></Phone>;
}

function BankDemo({ stage, next }: { stage: number; next: () => void }) {
  if (stage === 0) return <LockScreen time="7:11" date="Monday, March 18" sender="Messages" title="Chase Fraud Alert" body="Did you approve $742.18 at BEST BUY? Review now." onOpen={next} />;
  if (stage === 1) return <Phone><div className={styles.messagesApp}><MessageHeader name="Chase Fraud Alert" detail="Unknown Sender" /><div className={styles.thread}><div className={styles.threadTime}>Today 7:11 AM</div><div className={styles.incoming}>CHASE: Did you approve $742.18 at BEST BUY? Online access will be locked in 15 minutes if you do not review.</div><button className={`${styles.messageLink} ${styles.bankLink}`} onClick={next}><span>Chase account security</span><b>Review unusual transaction</b><small>chase-secure-review.com</small></button><div className={styles.senderWarning}>Sent from an ordinary number - not a saved Chase short code.</div></div><MessageComposer /></div></Phone>;
  if (stage === 2) return <Phone><div className={styles.mobileBrowser}><ChromeBar domain="chase-secure-review.com" /><div className={styles.bankLogin}><div className={styles.bankBrand}>CHASE</div><h2>Review unusual activity</h2><p>Sign in to confirm or decline the $742.18 Best Buy purchase.</p><label>Username<input readOnly onClick={next} /></label><label>Password<input readOnly type="password" /></label><button onClick={next}>Sign in</button><small>Forgot username or password?</small></div></div></Phone>;
  if (stage === 3) return <Phone><div className={styles.mobileBrowser}><ChromeBar domain="chase-secure-review.com" /><div className={styles.bankLogin}><div className={styles.bankBrand}>CHASE</div><h2>Review unusual activity</h2><p>Sign in to confirm or decline the $742.18 Best Buy purchase.</p><label>Username<AnimatedValue value="aisha.rahman" /></label><label>Password<AnimatedValue value="example-password" delay={900} secret /></label><button onClick={next}>Sign in</button><small>Forgot username or password?</small></div></div></Phone>;
  if (stage === 4) return <Phone><div className={styles.mobileBrowser}><ChromeBar domain="chase-secure-review.com" /><div className={styles.bankLogin}><div className={styles.bankBrand}>CHASE</div><h2>Verify your identity</h2><p>Enter the six-digit code sent to the phone ending in 0148.</p><div className={styles.otpBanner}><b>Messages</b><span>Chase: Your sign-in code is 381204. We will never call or text to ask for this code.</span></div><label>Verification code<AnimatedValue value="381204" delay={800} /></label><button onClick={next}>Verify</button></div></div></Phone>;
  if (stage === 5) return <Phone><div className={styles.mobileBrowser}><ChromeBar domain="chase-secure-review.com" /><div className={styles.siteSuccess}><span>check</span><h2>Transaction declined</h2><p>Your Chase account is secure. Online access will be restored shortly.</p><button onClick={next}>Done</button></div></div></Phone>;
  return <LockScreen time="7:19" date="Monday, March 18" sender="Chase" title="New Zelle recipient added" body="D. Morris was added to your recipients." second={{ sender: "Chase", title: "Zelle payment sent: $1,850.00", body: "If you did not send this, call the number on your card." }} onOpen={next} final />;
}

function EmergencyDemo({ stage, next }: { stage: number; next: () => void }) {
  if (stage === 0) return <LockScreen time="1:36" date="Thursday, March 21" sender="Messages" title="Maybe: Yusuf" body="Mom, my phone broke. This is my temporary number." onOpen={next} />;
  if (stage === 1) return <Phone><div className={styles.messagesApp}><MessageHeader name="Maybe: Yusuf" detail="+1 (312) 555-0184" /><div className={styles.thread}><div className={styles.threadTime}>Today 1:36 PM</div><div className={styles.incoming}>Mom, my phone broke. This is my temporary number.</div><div className={styles.incoming}>I'm safe, but I damaged a borrowed laptop and need help before 2:00.</div><div className={styles.outgoing}>Are you okay? I can call your roommate.</div><button className={styles.continueThread} onClick={next}>New message received</button></div><MessageComposer /></div></Phone>;
  if (stage === 2) return <Phone><div className={styles.messagesApp}><MessageHeader name="Maybe: Yusuf" detail="+1 (312) 555-0184" /><div className={styles.thread}><div className={styles.incoming}>Please don't call anyone. The microphone is broken and I am embarrassed.</div><div className={styles.incoming}>I need $950 now. Zelle it to repairs.help24@example.com before 2:00. I will explain tonight.</div><div className={styles.outgoing}>Okay, give me one minute.</div><button className={styles.paymentLink} onClick={next}><span>Zelle payment request</span><b>repairs.help24@example.com</b><small>Open bank app</small></button></div><MessageComposer /></div></Phone>;
  if (stage === 3) return <Phone><div className={`${styles.paymentApp} ${styles.zelleApp}`}><header><button>&lt;</button><b>Zelle</b><span /></header><div className={styles.recipient}><span>RH</span><b>repairs.help24@example.com</b><small>New recipient - name shown: Ryan H.</small></div><div className={styles.amount}><span>$</span><b>950.00</b></div><p className={styles.paymentWarning}>Only send money to people you know and trust. You may not be able to get this money back.</p><button onClick={next}>Review</button></div></Phone>;
  if (stage === 4) return <Phone><div className={`${styles.paymentApp} ${styles.zelleApp}`}><header><button>&lt;</button><b>Review Zelle payment</b><span /></header><div className={styles.reviewTransfer}><small>YOU ARE SENDING</small><strong>$950.00</strong><span>to Ryan H.</span><dl><dt>Recipient</dt><dd>repairs.help24@example.com</dd><dt>Delivery</dt><dd>Typically within minutes</dd><dt>From</dt><dd>Checking ...1842</dd></dl><p>Zelle payments to enrolled recipients are typically final.</p><button onClick={next}>Send $950.00</button></div></div></Phone>;
  return <Phone dark><div className={styles.callScreen}><small>incoming call</small><span className={styles.callAvatar}>Y</span><h2>Yusuf</h2><p>mobile</p><div className={styles.transferToast}><b>Zelle payment sent</b><span>$950.00 to Ryan H.</span></div><div className={styles.callActions}><button className={styles.decline} onClick={next}>decline</button><button className={styles.accept} onClick={next}>answer</button></div></div></Phone>;
}

function GameDemo({ stage, next }: { stage: number; next: () => void }) {
  if (stage === 0) return <AndroidPhone dark><div className={styles.androidLock}><div className={styles.androidClock}><b>3:24</b><span>Wed, March 20</span></div><button className={styles.androidNotification} onClick={next}><span className={styles.androidMessageIcon}>M</span><div><b>Messages - Bilal</b><strong>Free Robux - working MOD</strong><p>It gives 10,000 Robux. Do it before they patch it.</p></div><small>now</small></button><div className={styles.androidLockHint}>Swipe up to unlock</div></div></AndroidPhone>;
  if (stage === 1) return <AndroidPhone><div className={styles.androidMessages}><header><button>&lt;</button><span>B</span><div><b>Bilal</b><small>Mobile</small></div><button>...</button></header><main><div className={styles.androidDate}>Today 3:24 PM</div><div className={styles.androidIncoming}>This Roblox Premium MOD gives free Robux and private servers.</div><button className={styles.gameLinkCard} onClick={next}><div className={styles.gameArt}><i /><b>ROBLOX PREMIUM</b><small>ROBUX MOD</small></div><span>robux-bonus-mod.com</span><strong>Roblox MOD - 10,000 Robux</strong><small>Android download - updated today</small></button><div className={styles.androidIncoming}>It is not on Google Play. You have to install the APK.</div></main><footer>Text message</footer></div></AndroidPhone>;
  if (stage === 2) return <AndroidPhone><div className={styles.androidChrome}><div className={styles.androidChromeTop}><b>Chrome</b><span>3</span><span>...</span></div><div className={styles.androidAddress}>robux-bonus-mod.com/roblox-premium</div><main className={styles.gameDownloadPage}><div className={styles.gameArtLarge}><i /><b>ROBLOX PREMIUM</b><small>ROBUX MOD</small></div><div className={styles.gameRating}><b>Roblox Premium MOD</b><span>4.9 stars&nbsp;&nbsp; 2M downloads</span></div><ul><li>10,000 free Robux</li><li>Premium access unlocked</li><li>Private servers included</li></ul><button onClick={next}>Download APK</button><small>Version 2.672.0 - 184 MB - Android</small></main></div></AndroidPhone>;
  if (stage === 3) return <AndroidPhone><div className={styles.androidChrome}><div className={styles.androidChromeTop}><b>Chrome</b><span>3</span><span>...</span></div><div className={styles.androidAddress}>robux-bonus-mod.com/roblox-premium</div><main className={`${styles.gameDownloadPage} ${styles.dimmedPage}`}><div className={styles.gameArtLarge}><i /><b>ROBLOX PREMIUM</b><small>ROBUX MOD</small></div></main><div className={styles.androidDownloadSheet}><span>!</span><h2>This file may be harmful</h2><p>Do you still want to download <b>Roblox_Premium_Mod.apk</b>?</p><div><button>Cancel</button><button onClick={next}>Download anyway</button></div></div></div></AndroidPhone>;
  if (stage === 4) return <AndroidPhone><div className={styles.androidSettings}><header><button>&lt;</button><b>Install unknown apps</b></header><div className={styles.settingsApp}><span className={styles.chromeAppIcon}>C</span><div><b>Chrome</b><small>Allow app installs from this source</small></div></div><p>Your phone and personal data are more vulnerable to attack by unknown apps. You are responsible for any damage or data loss.</p><button className={styles.sourceToggle} onClick={next}><div><b>Allow from this source</b><small>Not recommended</small></div><span><i /></span></button></div></AndroidPhone>;
  if (stage === 5) return <AndroidPhone><div className={styles.packageInstaller}><span className={styles.gameAppIcon}>RB</span><h2>Do you want to install this app?</h2><b>Roblox Premium Helper</b><p>This app will be able to:</p><ul><li>Read your text messages</li><li>Read all notifications</li><li>Display over other apps</li></ul><small>Source: Chrome</small><div><button>Cancel</button><button onClick={next}>Install</button></div></div></AndroidPhone>;
  if (stage === 6) return <AndroidPhone><div className={styles.accessibilityScreen}><header><button>&lt;</button><b>Allow restricted setting?</b></header><span className={styles.gameAppIcon}>RB</span><h2>Roblox Rewards Helper</h2><p className={styles.restrictedWarning}>This setting can put your personal and financial information at risk.</p><section><b>Full control of your device</b><p>View and control the screen, read text you type, and perform actions on your behalf.</p></section><div className={styles.accessibilityActions}><button>Don't allow</button><button onClick={next}>Allow</button></div></div></AndroidPhone>;
  return <AndroidPhone dark><div className={styles.malwareLock}><div className={styles.malwareTop}><span className={styles.gameAppIcon}>RB</span><b>Roblox Rewards Helper</b></div><div className={styles.lockedDeviceIcon}>!</div><h2>Device locked</h2><p>Rewards verification is running. System navigation and other apps are unavailable.</p><div className={styles.malwareEvents}><span><b>Accessibility service</b> On</span><span><b>Display over other apps</b> On</span><span><b>Notifications accessed</b> 14 read</span></div><button onClick={next}>Restart in safe mode</button></div></AndroidPhone>;
}

function DesktopFrame({ children }: { children: React.ReactNode }) {
  return <div className={styles.desktopFrame}><div className={styles.desktopCamera} />{children}</div>;
}

function SupportDemo({ stage, next }: { stage: number; next: () => void }) {
  if (stage === 0) return <DesktopFrame><div className={styles.desktopBrowser}><div className={styles.desktopTabs}><i /><i /><i /><span>Chicago Community News</span></div><div className={styles.desktopAddress}>chicago-community-news.example/local</div><div className={styles.newsContent}><header>CHICAGO COMMUNITY NEWS</header><main><small>LOCAL UPDATE</small><h1>City announces spring road repairs</h1><p>Work begins next week across several neighborhood corridors. Drivers should expect temporary lane closures.</p><div><span>Weather 54 F</span><span>Traffic Moderate</span><span>Updated 5:32 PM</span></div></main></div><div className={styles.securityPopup}><header>Microsoft Windows Security <span>x</span></header><main><b>!</b><h2>Microsoft Defender alert</h2><p>Trojan spyware detected. Your passwords and financial information may be at risk.</p><div>Security scan <strong>87%</strong><i><em /></i></div><button onClick={next}>Call Microsoft Support: 1-888-555-0199</button></main></div></div></DesktopFrame>;
  if (stage === 1) return <DesktopFrame><div className={styles.fullWarning}><header>MICROSOFT WINDOWS SECURITY WARNING</header><main><span>!</span><h1>Do not close this window</h1><p>Windows has been locked to protect your passwords, email, and banking information.</p><div className={styles.warningTimer}><small>Support case expires in</small><b>04:59</b></div><button onClick={next}>Call 1-888-555-0199</button><small>Error code: DEFENDER-0X8007. Closing this page may cause data loss.</small></main></div></DesktopFrame>;
  if (stage === 2) return <DesktopFrame><div className={styles.callDesk}><div className={styles.callStrip}><span>Phone call - Microsoft Support</span><b>1-888-555-0199</b><small>00:02:14</small></div><div className={styles.agentPanel}><span>MS</span><h2>"I am a Microsoft-certified security technician."</h2><p>Keep the warning open. I will connect securely and remove the Trojan before your accounts are compromised.</p><button onClick={next}>Follow the technician's instructions</button></div></div></DesktopFrame>;
  if (stage === 3) return <DesktopFrame><div className={styles.supportSite}><header><b>Microsoft Support Center</b><span>Case ID MS-839214</span></header><main><div className={styles.supportLogo}>Q</div><h2>Download QuickSupport Remote</h2><p>Your technician is waiting. Install the remote-support app to begin the repair.</p><div className={styles.downloadFile}><span>EXE</span><div><b>QuickSupport-Remote.exe</b><small>Downloaded from microsoft-helpdesk-support.com</small></div></div><button onClick={next}>Open downloaded file</button></main></div></DesktopFrame>;
  if (stage === 4) return <DesktopFrame><div className={styles.permissionDesk}><div className={styles.permissionDialog}><span className={styles.supportLogo}>Q</span><h2>Allow remote control?</h2><p>QuickSupport Remote will be able to view your screen, control your mouse and keyboard, transfer files, and read clipboard contents.</p><label>Session code<AnimatedValue value="839 214" /></label><div><button>Cancel</button><button onClick={next}>Allow</button></div></div></div></DesktopFrame>;
  if (stage === 5) return <DesktopFrame><div className={styles.remoteDesktop}><div className={styles.remoteRibbon}><span>QuickSupport Remote</span><b>REMOTE SESSION ACTIVE</b><span className={styles.remoteControl}>End session</span></div><div className={styles.fakeDesktopIcons}><span>Mail</span><span>Photos</span><span>Documents</span><span>Banking</span></div><div className={styles.remoteCursor}>cursor</div><button className={styles.remoteNotice} onClick={next}><b>Technician:</b> Open your bank account so I can verify that the Trojan did not move money.</button></div></DesktopFrame>;
  return <DesktopFrame><div className={styles.bankExposure}><div className={styles.remoteRibbon}><span>QuickSupport Remote</span><b>REMOTE SESSION ACTIVE</b><button onClick={next}>End session</button></div><div className={styles.exposedBank}><header>CHASE</header><main><small>TOTAL CHECKING</small><h1>$12,480.22</h1><div><span>Account activity</span><b>Pay & transfer</b></div></main></div><div className={styles.remoteNotice}>The caller watches as Kareem signs in while remote control is still active.</div></div></DesktopFrame>;
}

function DemoScene({ scenario, stage, next }: { scenario: Scenario; stage: number; next: () => void }) {
  if (scenario.id === "delivery") return <DeliveryDemo stage={stage} next={next} />;
  if (scenario.id === "social") return <SocialDemo stage={stage} next={next} />;
  if (scenario.id === "bank") return <BankDemo stage={stage} next={next} />;
  if (scenario.id === "emergency") return <EmergencyDemo stage={stage} next={next} />;
  if (scenario.id === "support") return <SupportDemo stage={stage} next={next} />;
  return <GameDemo stage={stage} next={next} />;
}

function EvidenceOverlay({ scenario, stage }: { scenario: Scenario; stage: number }) {
  const evidence = evidenceByScenario[scenario.id][stage];
  const overlayRef = useRef<HTMLDivElement>(null);
  const [boxes, setBoxes] = useState<MeasuredBox[]>([]);

  useLayoutEffect(() => {
    const overlay = overlayRef.current;
    const visual = overlay?.parentElement;
    if (!overlay || !visual) return;

    let active = true;
    let measureFrame = 0;
    let trackingFrame = 0;
    const selectors = evidenceTargets[scenario.id][stage];
    const targets = Array.from(new Set(selectors.flatMap((selector) => Array.from(visual.querySelectorAll<HTMLElement>(selector)))));

    const measure = () => {
      if (!active) return;
      const visualRect = visual.getBoundingClientRect();
      if (!visualRect.width || !visualRect.height) return;
      const padding = 6;
      const measured = targets.flatMap((target) => {
        const rect = target.getBoundingClientRect();
        if (!rect.width || !rect.height) return [];
        const left = Math.max(visualRect.left, rect.left - padding);
        const top = Math.max(visualRect.top, rect.top - padding);
        const right = Math.min(visualRect.right, rect.right + padding);
        const bottom = Math.min(visualRect.bottom, rect.bottom + padding);
        return [{
          left: ((left - visualRect.left) / visualRect.width) * 100,
          top: ((top - visualRect.top) / visualRect.height) * 100,
          width: ((right - left) / visualRect.width) * 100,
          height: ((bottom - top) / visualRect.height) * 100
        }];
      });
      setBoxes(measured);
    };

    const scheduleMeasure = () => {
      window.cancelAnimationFrame(measureFrame);
      measureFrame = window.requestAnimationFrame(measure);
    };
    const trackingStarted = performance.now();
    const trackAnimatedLayout = () => {
      measure();
      if (performance.now() - trackingStarted < 900) {
        trackingFrame = window.requestAnimationFrame(trackAnimatedLayout);
      }
    };
    const observer = new ResizeObserver(scheduleMeasure);
    observer.observe(visual);
    targets.forEach((target) => observer.observe(target));
    window.addEventListener("resize", scheduleMeasure);
    document.addEventListener("fullscreenchange", scheduleMeasure);
    scheduleMeasure();
    trackingFrame = window.requestAnimationFrame(trackAnimatedLayout);
    document.fonts?.ready.then(scheduleMeasure);

    return () => {
      active = false;
      window.cancelAnimationFrame(measureFrame);
      window.cancelAnimationFrame(trackingFrame);
      observer.disconnect();
      window.removeEventListener("resize", scheduleMeasure);
      document.removeEventListener("fullscreenchange", scheduleMeasure);
    };
  }, [scenario.id, stage]);

  return <div ref={overlayRef} className={styles.evidenceLayer} aria-hidden="true">{boxes.map((box, index) => {
    const reachesBottom = box.top + box.height > 90;
    const labelClass = box.top < 8
      ? reachesBottom ? styles.redlineLabelInside : styles.redlineLabelBelow
      : "";

    return <div key={`${scenario.id}-${stage}-${index}`} className={`${styles.redline} ${labelClass}`} style={{ left: `${box.left}%`, top: `${box.top}%`, width: `${box.width}%`, height: `${box.height}%` }}>{index === 0 && <span>{evidence.label}</span>}</div>;
  })}</div>;
}

function AnalysisPanel({ scenario, stage, next, previous, goTo, restart, exit }: { scenario: Scenario; stage: number; next: () => void; previous: () => void; goTo: (stage: number) => void; restart: () => void; exit: () => void }) {
  const item = scenario.stages[stage];
  const evidence = evidenceByScenario[scenario.id][stage];
  const isLast = stage === scenario.stages.length - 1;
  return <aside className={styles.analysisPanel}><div className={styles.analysisTop}><button onClick={exit}>&lt;- Exit replay</button><span>{scenario.number} / {scenario.title}</span><button onClick={restart}>Restart</button></div><div className={styles.analysisBody}><div className={styles.analysisProgress}>{scenario.stages.map((_, index) => <button key={index} aria-label={`Go to scene ${index + 1}`} aria-current={index === stage ? "step" : undefined} onClick={() => goTo(index)} className={index <= stage ? styles.progressActive : ""} />)}</div><p className={styles.analysisEyebrow}>SCENE {stage + 1} OF {scenario.stages.length}</p><h2>{item.title}</h2><section><span>WHAT THE CRIMINAL IS DOING</span><p>{item.attacker}</p></section><section className={styles.clueSection}><span>REDLINED ON THE SCREEN</span><p><b>{evidence.label}:</b> {item.clue}</p></section><section className={styles.actionSection}><span>WHAT TO DO NOW</span><p>{evidence.action}</p></section>{isLast && <div className={styles.stopRule}><b>Use a separate trusted path.</b><p>Close the message or page. Open the official app, use a saved bookmark, or call a number you already know.</p></div>}</div><nav className={styles.analysisNav} aria-label="Replay navigation"><button onClick={previous} disabled={stage === 0}><span>&lt;-</span> Previous</button><small>{stage + 1} / {scenario.stages.length}</small><button onClick={isLast ? exit : next}>{isLast ? "Exit replay" : "Next scene"}<span>-&gt;</span></button></nav></aside>;
}

function Player({ scenario, mode, initialStage, onStageChange, onExit }: { scenario: Scenario; mode: Mode; initialStage: number; onStageChange: (stage: number) => void; onExit: () => void }) {
  const [stage, setStage] = useState(initialStage);
  const last = stage === scenario.stages.length - 1;

  useEffect(() => {
    setStage(initialStage);
  }, [initialStage]);

  const goTo = (value: number) => {
    const nextStage = Math.max(0, Math.min(value, scenario.stages.length - 1));
    setStage(nextStage);
    onStageChange(nextStage);
  };
  const next = () => {
    if (last) {
      onExit();
      return;
    }
    goTo(stage + 1);
  };
  const previous = () => goTo(stage - 1);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.matches("input, textarea, select")) return;

      if (event.key === "Escape") onExit();
      else if (event.key === "ArrowRight") next();
      else if (event.key === "ArrowLeft") previous();
      else if (event.key === "Home") goTo(0);
      else return;
      event.preventDefault();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [stage, onExit]);

  if (mode === "audience") return <main className={styles.audiencePlayer}><DemoScene scenario={scenario} stage={stage} next={next} /></main>;
  return <main className={styles.analysisPlayer}><section className={styles.analysisScene}><div className={`${styles.analysisVisual} ${scenario.id === "support" ? styles.desktopVisual : styles.phoneVisual}`}><DemoScene scenario={scenario} stage={stage} next={next} /><EvidenceOverlay scenario={scenario} stage={stage} /></div></section><AnalysisPanel scenario={scenario} stage={stage} next={next} previous={previous} goTo={goTo} restart={() => goTo(0)} exit={onExit} /></main>;
}

function Wordmark() {
  return <div className={styles.wordmark}><img src="/cyber-shield.svg" alt="" /><b>Community Cyber Safety Lab</b></div>;
}

function ScenarioLauncher({ scenario, onBack, onPlay }: { scenario: Scenario; onBack: () => void; onPlay: (mode: Mode) => void }) {
  const [copied, setCopied] = useState(false);
  const copyLink = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };
  return <main className={styles.launcher}><header className={styles.siteHeader}><button onClick={onBack}>&lt;- All scenarios</button><Wordmark /><button className={styles.shareButton} onClick={copyLink}>{copied ? "Link copied" : "Copy share link"}</button></header><section className={styles.scenarioIntro}><div className={styles.scenarioNumber}>{scenario.number}</div><div><p>{scenario.channel}</p><h1>{scenario.title}</h1><h2>{scenario.summary}</h2></div></section><section className={styles.realStory}><div><span>DOCUMENTED REAL-WORLD PATTERN</span><p>{scenario.story.realWorld}</p></div><a href={scenario.story.sourceUrl} target="_blank" rel="noreferrer">{scenario.story.sourceLabel} -&gt;</a></section><section className={styles.storyLine}><div><span>PERSON</span><p>{scenario.story.person}</p></div><div><span>MOMENT</span><p>{scenario.story.moment}<br />{scenario.story.setup}</p></div><div><span>WHAT ARRIVES</span><p>{scenario.story.starts}</p></div><div><span>WHAT HAPPENS</span><p>{scenario.story.outcome}</p></div></section><section className={styles.modeChooser}><button onClick={() => onPlay("audience")}><span>01</span><div><b>Audience experience</b><p>See only what the person sees and follow the realistic flow.</p></div><i>-&gt;</i></button><button onClick={() => onPlay("analysis")}><span>02</span><div><b>Behind-the-scenes replay</b><p>Replay the same flow with the exact warning signs redlined.</p></div><i>-&gt;</i></button></section></main>;
}

function RoutedHome() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const scenarioParam = searchParams.get("scenario");
  const modeParam = searchParams.get("mode");
  const selected = scenarios.find((scenario) => scenario.id === scenarioParam) ?? null;
  const playing: Mode | null = selected && (modeParam === "audience" || modeParam === "analysis") ? modeParam : null;
  const requestedScene = Number.parseInt(searchParams.get("scene") ?? "1", 10) - 1;
  const initialStage = selected ? Math.max(0, Math.min(Number.isFinite(requestedScene) ? requestedScene : 0, selected.stages.length - 1)) : 0;
  const scenarioUrl = (scenario: ScenarioId, mode?: Mode, stage = 0) => {
    const params = new URLSearchParams({ scenario });
    if (mode) {
      params.set("mode", mode);
      params.set("scene", String(stage + 1));
    }
    return `/?${params.toString()}`;
  };
  const exitPlayer = () => {
    if (selected) router.push(scenarioUrl(selected.id));
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => undefined);
  };
  const play = (mode: Mode) => {
    if (selected) router.push(scenarioUrl(selected.id, mode));
    document.documentElement.requestFullscreen?.().catch(() => undefined);
  };
  const updateStage = (stage: number) => {
    if (selected && playing) router.replace(scenarioUrl(selected.id, playing, stage), { scroll: false });
  };
  if (selected && playing) return <Player key={`${selected.id}-${playing}`} scenario={selected} mode={playing} initialStage={initialStage} onStageChange={updateStage} onExit={exitPlayer} />;
  if (selected) return <ScenarioLauncher scenario={selected} onBack={() => router.push("/")} onPlay={play} />;
  return <main className={styles.home}><header className={styles.siteHeader}><Wordmark /><small>Six sourced presentation scenarios</small></header><section className={styles.homeIntro}><p>CYBER SAFETY DEMONSTRATION</p><h1>See how everyday scams actually unfold.</h1><span>Choose a documented scam pattern. Present the victim's experience first, then replay it with the criminal's objective and exact warning signs.</span></section><section className={styles.scenarioList}>{scenarios.map((scenario) => <button key={scenario.id} onClick={() => router.push(scenarioUrl(scenario.id))}><span className={styles.listNumber}>{scenario.number}</span><div><b>{scenario.title}</b><p>{scenario.summary}</p></div><small>{scenario.channel}<br />{scenario.duration}</small><i>-&gt;</i></button>)}</section><footer className={styles.homeFooter}><span>All names, accounts, phone numbers, fake domains, downloads, and transactions shown in the demos are synthetic.</span><span>Official sources are linked on each scenario.</span></footer></main>;
}

export default function Home() {
  return <Suspense fallback={<main className={styles.home} />}><RoutedHome /></Suspense>;
}
