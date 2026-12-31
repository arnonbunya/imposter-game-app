# Putting Crumbluff on the App Store

You need a Mac with Xcode 26 or later, and an [Apple Developer Program](https://developer.apple.com/programs/) membership (99 USD a year). The app leaves the store if the membership lapses.

## 1. Try it on your iPhone (free, no membership needed)

1. Clone the repository on your Mac and open `ios/Crumbluff.xcodeproj`.
2. Select the **Crumbluff** target, then **Signing & Capabilities**, and choose your team. A free Apple Account shows as "Personal Team"; apps signed that way stop opening after 7 days.
3. Plug in your iPhone, pick it at the top of the window and press Run.

## 2. Create the listing

In [App Store Connect](https://appstoreconnect.apple.com), go to **Apps**, then **+**, then **New App**. The bundle ID is `com.arnonbunya.crumbluff`. It can't change after the first upload, so change it in Xcode first if you want another. If it isn't in the list, register it at developer.apple.com under Identifiers.

| Field | Value |
| --- | --- |
| Name | Crumbluff |
| Subtitle | Imposter party word game |
| Category | Games: Party (primary), Word (secondary) |
| Price | Free |
| Keywords | `imposter,party,word,bluff,friends,group,undercover,guess,pass,phone,offline,family,spy,secret` |
| Privacy policy URL | your website address followed by `/privacy.html` |
| Support URL | a page with a way to contact you. Apple requires this and shows it publicly |
| App privacy | Data not collected |
| Screenshots | `ios/store/1.png` to `6.png`, in the 6.9" iPhone slot |

**Description**

> Everyone gets the secret word. Someone is faking it.
>
> Crumbluff is a party game for 3 to 20 people and one phone. Pass it around, lift the lid and read your word. The imposter doesn't get one, so they have to bluff. Take turns saying one word about the secret, then argue, point fingers and vote.
>
> • 18 word packs with 540 words, plus packs you write yourself
> • Choose how many imposters, or let Chef's surprise decide
> • Give the imposter a clue, the pack name, or nothing at all
> • Talk timer and running scores
> • 14 shifty-looking food characters
> • Works offline. No accounts, no ads, no tracking, nothing to buy

**Age rating.** Answer the questionnaire honestly and Apple works out the rating. The optional After hours pack has suggestive themes, and a few words mention alcohol, so answer "Infrequent" for mature or suggestive themes and for alcohol references. Everything else is "None". For a lower rating, remove that pack from `web/words.js` first.

**Notes for the reviewer**

> Crumbluff is a pass-the-phone game, so one person can test it alone. Tap Start round, slide the lid up to see the word, let go, tap "Got it", and repeat for each player. The whole game is inside the app and works in airplane mode. No account is needed. The app uses haptics and keeps the screen on during a round.

## 3. Upload and submit

1. In Xcode, choose **Any iOS Device** at the top, then **Product**, **Archive**.
2. In the window that opens, choose **Distribute App**, **App Store Connect**, **Upload**.
3. After it finishes processing, the build appears in App Store Connect. Try it through TestFlight first.
4. Add the build to the version page and choose **Add for Review**, then submit.

For each later upload, raise the build number (**General**, **Build**).

## What Apple may question

- **Minimum functionality (4.2).** Apple rejects apps that are only a website in a wrapper. This one contains the whole game, works offline and uses haptics, which helps, but it isn't guaranteed.
- **Crowded categories (4.3).** There are many imposter games. Point to the original characters, the lid mechanic, custom packs and scoring.
- **Other people's names (5.2).** Some packs use real film, show, brand and celebrity names as words to guess. Keep them out of the listing, keywords and screenshots. If Apple objects, remove the packs `film`, `tv`, `music`, `games` and `brands` from `web/words.js`.
