import asyncio
from playwright.async_api import async_playwright, expect
import os

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page()

        # Listen for any unexpected errors
        page.on("pageerror", lambda exc: print(f"PAGE ERROR: {exc}"))

        # Navigate to the local HTML file
        file_path = os.path.abspath('index.html')
        await page.goto(f'file://{file_path}')

        # Wait for the grid to be generated
        await expect(page.locator('#seating-chart .seat')).to_have_count(30)

        # Add students
        students = ["Alice", "Bob", "Charlie", "Diana", "Edward", "Fiona"]
        for student in students:
            await page.locator("#student-name").fill(student)
            await page.locator("#add-student").click()
        await expect(page.locator('#student-list .student')).to_have_count(6)

        # --- Test Drag and Drop to empty seat ---
        await page.drag_and_drop('div.student[data-student-name="Alice"]', 'div.seat[data-seat-id="10"]')
        await expect(page.locator('div.seat[data-seat-id="10"] .student')).to_have_text("Alice")

        # --- Test Randomize ---
        await page.locator("#randomize").click()
        await expect(page.locator('#student-list .student')).to_have_count(0)
        await expect(page.locator('#seating-chart .student')).to_have_count(6)

        # Take a final screenshot for verification
        await page.screenshot(path="jules-scratch/verification/verification.png")

        await browser.close()

if __name__ == '__main__':
    asyncio.run(main())