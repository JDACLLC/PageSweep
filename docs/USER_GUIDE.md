# PageSweep User Guide

Use this guide to install the unpacked extension, capture webpages, and resolve common issues.

**PageSweep — Capture the whole page.**

PageSweep is proprietary beta software provided for personal or internal evaluation, testing, and feedback under the PageSweep Beta Evaluation License included with the extension.

## Install the extension

![Four-step visual guide for installing PageSweep from GitHub](images/pagesweep-github-install.png)

1. On the GitHub project page, select **Code**, then select **Download ZIP**.
2. Open the downloaded ZIP and extract its contents.
3. Open `chrome://extensions` in Google Chrome.
4. Turn on **Developer mode**.
5. Select **Load unpacked**.
6. Choose the extracted project folder that contains `manifest.json`.
7. Confirm **PageSweep** appears without an error.
8. Open Chrome's extensions menu and pin **PageSweep** to the toolbar.

> **Tip:** Pin the extension from Chrome's extensions menu so its toolbar icon is always visible.

> **Tip:** After a project update, use the extension card's **Reload** button before testing.

> **Common issue:** Chrome says the manifest cannot be loaded.  
> **Solution:** Confirm you extracted the ZIP and selected the extracted project root containing `manifest.json`. Chrome cannot load the ZIP file directly.

> **Common issue:** The latest changes do not appear.  
> **Solution:** Reload the extension at `chrome://extensions`, then refresh the webpage.

## Capture a webpage

[Screenshot: PageSweep progress card with the flying robot rising above the illuminated progress track.]

1. Open a normal webpage using an `http` or `https` address, or an enabled local `file` page.
2. Select the **PageSweep** toolbar icon once.
3. Keep the toolbar popup open and watch the flying robot move forward and upward while the page scrolls from top to bottom. The toolbar robot has white eyes when idle and alternates white and purple during capture; progress numbers remain inside the popup status copy.
4. Confirm the page returns to its starting position.
5. Wait for the green check above the end of the progress track and **Download started**, then open the PNG downloaded by Chrome.

The green success popup closes after about 1.7 seconds. An amber card and exclamation mark indicate a capture problem. If no progress arrives for 60 seconds, the popup shows a retry message; a slow background capture can still finish and replace that warning. Refresh the page before retrying a confirmed failure.

The filename uses the website hostname and capture time, such as `example.com_2026-08-12_14-01-32.png`.

PageSweep uses Chrome's configured download location—normally the **Downloads** folder. If Chrome's **Ask where to save each file before downloading** setting is enabled, Chrome may ask where to save the PNG. PageSweep does not choose or create a separate folder.

> **Tip:** Avoid interacting with the tab while capture is in progress.

> **Tip:** Keep the target tab visible until the capture finishes because Chrome captures the visible tab.

> **Common issue:** No file downloads.  
> **Solution:** Confirm the page uses `http`, `https`, or an enabled local `file` address. Then open the extension's service-worker console from `chrome://extensions` and check which capture stage reported the error.

> **Common issue:** A local HTML test page does not capture.
> **Solution:** Open the extension details at `chrome://extensions` and enable **Allow access to file URLs**. Local files remain accessible only after you click the extension.

> **Common issue:** An exceptionally tall screenshot looks less sharp when enlarged.  
> **Solution:** Chrome limits the size of one export canvas. V1 preserves the complete page at the highest safe uniform resolution and logs a warning when it must reduce resolution.

## Capture a page shown inside another page

[Screenshot: PageSweep popup asking to allow access to embedded content, with Allow & capture and Visible area only buttons.]

Some share links, such as muse.ai pages, show their content inside a box from another website. PageSweep can capture the whole thing, but Chrome needs your permission first.

1. Select the **PageSweep** toolbar icon.
2. If the popup says the content is embedded from another site, select **Allow & capture**.
3. Approve Chrome's prompt. PageSweep then captures the full content and downloads one PNG.
4. To capture only what is on screen instead, select **Visible area only**.

> **Tip:** Chrome remembers your choice for that site, so you are asked only once per site.

> **Tip:** Expand any collapsed sections before capturing. PageSweep captures the page as it looks.

> **Common issue:** The popup says access was not granted.  
> **Solution:** Select **Allow & capture** again and approve Chrome's prompt, or choose **Visible area only**.

> **Common issue:** You want to remove a site's access later.  
> **Solution:** Open `chrome://extensions`, select **Details** on PageSweep, and remove the site under **Site access**.

## Current limitations

- Lazy-loaded content receives a bounded opportunity to render. Dynamic infinite feeds are captured only to the finite boundary established near the start, with limited growth for normal page expansion.
- Chrome-protected pages such as `chrome://` pages cannot be captured.

## Review the welcome and limitations guide

PageSweep opens this guide once after its first installation. Select **Got it** to close it. To review it later, open PageSweep's extension options from Chrome's extension controls.

## Send beta feedback

Select **Send feedback** in the welcome guide to open the private PageSweep Google Form. PageSweep also offers the form after the third successful capture.

- **Give feedback** opens the form and stops future invitations.
- **Maybe later** schedules the next invitation after 6 additional successful captures, then after 9, 12, and 15 additional captures. After the final invitation, PageSweep stops asking.

The successful-capture count and prompt preference stay locally in Chrome. PageSweep does not transmit them.

## Development diagnostics

1. Open `chrome://extensions`.
2. Select **PageSweep**.
3. Click the **service worker** link.
4. Run a capture and inspect its progress, dimensions, `cleanupErrors`, and stage-specific error messages.
