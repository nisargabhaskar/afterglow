# Afterglow

An interactive behavioral data story exploring how viewing behavior changes across time of day, session length, content preference, and retention.

`Afterglow` is a cinematic data story about the patterns people leave behind after they press play.

![Afterglow social preview](/Users/nisargabhaskar/Documents/trial/public/social-preview.svg)

This project is designed to feel closer to a Netflix-style internal analytics story than a generic dashboard. The focus is on visual clarity, storytelling flow, restrained interactions, and polished presentation rather than heavy ML or backend complexity.

## What It Shows

- Viewing patterns across the day, comparing weekday and weekend behavior
- Session length distribution with casual vs binge user modes
- Seasonal genre preference shifts across the year
- Retention and drop-off curves for episode and movie viewing
- Linked interactions that carry genre context across multiple charts

## Stack

- React
- TypeScript
- Vite
- Custom SVG-based data visualizations

## Project Structure

- [src/App.tsx](/Users/nisargabhaskar/Documents/trial/src/App.tsx): main application, simulated data, chart components, and story flow
- [src/styles.css](/Users/nisargabhaskar/Documents/trial/src/styles.css): visual system, layout, typography, and responsive styling
- [package.json](/Users/nisargabhaskar/Documents/trial/package.json): scripts and dependencies

## Running Locally

```bash
npm install
npm run dev
```

Then open the local Vite URL shown in the terminal.

## Build

```bash
npm run build
```

The production output is generated in `dist/`.

## Design Notes

- Minimal palette with a small set of accent colors
- Large editorial typography and generous whitespace
- Smooth, lightweight interactions instead of heavy dashboard chrome
- Simulated but believable data patterns to support the narrative

## Sharing Assets

- Social preview image: [public/social-preview.svg](/Users/nisargabhaskar/Documents/trial/public/social-preview.svg)
- The app metadata in [index.html](/Users/nisargabhaskar/Documents/trial/index.html) is set up for Open Graph and Twitter cards
- You can reuse the same preview image for the GitHub repository social preview and project thumbnail

## Suggested Portfolio Description

Built an interactive data visualization experience exploring user viewing behavior across time, session patterns, genre preferences, and retention. Focused on clear data storytelling through custom visualizations, linked interactions, and a cinematic interface.
