# Custom parts in projects

What each project that uses EDS had to build itself: one generated file per project. Read them when planning a component, to see where EDS falls short in real use and whether more than one project has the same need.

A file has three groups:

- **In an issue:** covered by a proposal here, with links.
- **No issue yet:** worth a proposal once a second project needs the same.
- **Stays in the project:** too specific for EDS.

## Rules

- **The project's own repo is the source.** It logs each part where it's built and generates the file from that log. Don't edit the files here by hand; when an issue is opened or closed, update the project's log and generate again.
- **Repo names only.** A project goes by its repo's name, never by a product name. The text says what a part is, so it makes sense without knowing the project.
- **When EDS gets a part,** the project replaces its own, and the line goes away with the next update.
