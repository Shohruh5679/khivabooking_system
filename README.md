# Khiva Booking — QA artifacts

**Status: Experimental — QA workspace and source archives.**

The current default branch primarily contains the `.qa/` directory: browser-check scripts, packaged site archives, and a vendored Playwright Core installation. It does not expose the runnable booking application as an ordinary source tree at the repository root.

For the directly inspectable Xiva Bron demo and its setup instructions, use **[Shohruh5679/booking_system](https://github.com/Shohruh5679/booking_system)**. A browser-only copy is also available in the [portfolio demo](https://portifolio-phi-topaz-15.vercel.app/demos/xiva-bron/); it does not send real bookings.

## Current contents

- `.qa/check*.cjs` and `.qa/overflow.cjs`: browser-check scripts.
- `.qa/xiva-bron-site*.tar.gz`: versioned site archives.
- `.qa/node_modules/playwright-core/`: vendored browser-automation dependencies.

Archive contents have not been treated as a verified deployment or a completed booking backend. No application launch command is invented for this branch.

## Recommended next steps

If this is intended to become the main booking repository, restore the intended editable application source in a separate reviewed change, document its entry point, and regenerate dependencies from a package manifest. Preserve the archives until their purpose and contents have been reviewed. This documentation change deletes no files and changes no application behaviour.

For now, use `booking_system` for portfolio links and setup. Do not commit test accounts, browser profiles, or local credentials in future QA exports.

## O‘zbekcha

Joriy branch asosan QA skriptlari, sayt arxivlari va Playwright dependency fayllarini saqlaydi. Ishga tushiriladigan loyiha ildizda alohida manba tuzilmasi sifatida yo‘q. Ochiq kodli Xiva Bron demosini ko‘rish va ishga tushirish uchun [booking_system](https://github.com/Shohruh5679/booking_system) repozitoriysidan foydalaning. Mavjud arxivlar va kod o‘zgartirilmadi.
