# Browser Compatibility

Module: *Support for additional browsers* (Minor, 1 pt). CampusCart supports three browsers in addition to Google Chrome.

## Supported Browsers

| Browser | Engine | Minimum version | Status |
|---|---|---|---|
| Google Chrome | Blink | 111 | Supported, tested |
| Mozilla Firefox | Gecko | 128 | Supported, tested |
| Brave | Blink | 1.49 | Supported, tested |
| Safari | WebKit | 16.4 | Supported, engine tested |

## Verification Scope

The same Playwright scenario passed on all four (22/22 checks each):

- **Authentication:** sign-up, sign-in, sign-out, form validation, secure session cookie
- **Profile:** edit details; upload, replace and remove an avatar
- **Listings:** create with images, view gallery, delete
- **Search:** keyword, filters, sorting, pagination, back/forward
- **Friends:** send, cancel, accept, decline, remove, online status
- **GDPR:** data export and account deletion by email link
- **Pages:** every page in English, French and Arabic (RTL), at 1366×800 and 390×844
- **UI consistency:** same bundled font, controls and layout in every browser
- **Console:** no JavaScript errors or warnings

## Browser-Specific Limitations

| Browser | Limitation | What to do |
|---|---|---|
| Chrome, Brave | Warning for the self-signed TLS certificate | *Advanced → Proceed to localhost* |
| Firefox | Same certificate warning | *Advanced → Accept the Risk and Continue* |
| Safari | Same certificate warning | *Show Details → visit this website* |
| Safari | The Tab key skips links by default | Enable *Settings → Advanced → Press Tab to highlight each item on a webpage* |
| All | Arabic text uses the system font | None needed; letter shapes vary slightly |
| All | Built-in form validation messages use the browser's language | Change the browser's language if needed |

## Quick Evaluator Verification

1. Run `make up`, open `https://localhost:8443` in two browsers, and accept the certificate.
2. Open the developer console in both and keep it visible.
3. Sign up a different user in each browser, then publish a listing with images in one and find it with search in the other.
4. Send a friend request from one browser and accept it in the other.
5. Switch to Arabic and to a mobile width, and compare the layouts.
