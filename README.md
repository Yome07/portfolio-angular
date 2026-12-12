# PortfolioAngular

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 19.1.5.

## Resume and deployment

The portfolio and the LaTeX resume share the data in `src/assets/data.json`. Set `cv: true` on any experience or project you want to include in the resume. The bullet points for each experience come from `cvHighlights`.

```bash
npm run build:resume:tex && npm run build:resume:pdf
```

This command generates `tmp/cv.pdf` with pdfLaTeX. On every push, GitHub Actions restores the cached PDF or generates it if the cache is unavailable. It uploads the PDF as the `cv-pdf` artifact and includes it in the Angular build. Pushes to `main` deploy to production on Netlify. Pushes to other branches create preview deployments.

[Resume generation and deployment guide (in French)](docs/cv-et-deploiement.md)

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Karma](https://karma-runner.github.io) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
