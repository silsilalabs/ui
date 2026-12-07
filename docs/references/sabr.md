# Sabr Health Tracker

[Product source](https://github.com/silsilalabs/sabr-health-tracker) · [Public website](https://sabr.silsilalabs.com) · [Android v0.22.0 reference release](https://github.com/silsilalabs/sabr-health-tracker/releases/tag/v0.22.0)

## Shipped implementation references

### Android phone app

Screens from the v0.22.0 website’s synthetic Android capture set. Wear OS has a separate UI and is outside these phone references.

![Sabr Android Home in dark theme with its two medication adherence rings and today's checks](screens/sabr-android-home.webp)

| Tab, in order | Screenshot | Reference behavior |
| --- | --- | --- |
| Home | [Home](screens/sabr-android-home.webp) | Show today’s outcomes and the two separate daily rings: **Doses taken** and **On time**. Show both values in text. Keep daily progress distinct from date selection and from rolling trends. |
| Medicine | [Medicine](screens/sabr-android-medicine.webp) | Group medicine schedules visibly. Show the name, dose, schedule and state in text; keep editing and schedule adjustments scoped to the selected medicine. |
| Health | [Health](screens/sabr-android-health.webp) | Show the selected date range, health cards and units. Keep it clear whether a row is scheduled, recorded or still pending. |
| Insights | [Insights](screens/sabr-android-insights.webp) | Timeline and trend context belong here, such as adherence averages and streaks. Explain the time window and on-time metric; don’t replace either Home ring with a weekly summary. |
| History | [History](screens/sabr-android-history.webp) | Calendar selection and a detailed record for the chosen date; include a legend or text labels rather than using color as the only signal. |

Dose/result recording must show whether something was taken, on time, missed or corrected without relying on color alone. Distinguish scheduled time from recorded time. Treat deletion, resetting data, and edits to existing records differently from a simple navigation action, and avoid mixing example readings with measurements from real users. Check the product source before promising medication or reporting behavior beyond the screenshots.

### Public website

![Sabr public promotional site with Android download, feature summary and screenshots on its own sage surface](screens/sabr-web-public.webp)

This view comes from the shipped website implementation, with synthetic screenshot content.

- Use Sabr’s sage/teal public surfaces in light and dark, never Qadr’s plum treatment.
- The website is for introduction, download, setup, privacy and a sample screenshot gallery. Preserve ordinary links when enhancements are unavailable; the enlarged gallery should remain keyboard usable and restore focus when closed.
- The public site has **no sign-in, browser medication management, health-entry portal, or synchronized settings portal**. Do not imply the Android or wearable app behavior lives on the website. A potential web portal is [exploration only](exploration.md).
