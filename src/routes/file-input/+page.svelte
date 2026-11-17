<script lang="ts">
  // FileInput (code inputs plan C19): the button and the dropzone at M and
  // L, and a fake upload so the rows go Uploading › Uploaded (or Error for a
  // name with "fail" in it). Also the Playwright target (e2e/file-input.spec.ts).
  import FileInput from '$lib/file-input/FileInput.svelte';
  import type { FileItem } from '$lib/file-input/types';
  import DemoStage from '../DemoStage.svelte';

  let items = $state<FileItem[]>([
    { name: 'Report.pdf', size: 1_300_000 },
    { name: 'Budget 2027 with a very long name that truncates.xlsx', size: 82_000 }
  ]);
  let last = $state('nothing yet');

  function upload(files: File[]) {
    last = files.map((f) => f.name).join(', ');
    for (const file of files) {
      const item: FileItem = { name: file.name, size: file.size, status: 'uploading', progress: 0 };
      items = [...items.filter((i) => i.name !== file.name), item];
      const fail = /fail/i.test(file.name);
      const tick = setInterval(() => {
        items = items.map((i) => {
          if (i.name !== file.name) return i;
          const progress = Math.min(100, (i.progress ?? 0) + 25);
          if (fail && progress >= 50) {
            clearInterval(tick);
            return { ...i, status: 'error', error: 'Upload failed' };
          }
          if (progress === 100) {
            clearInterval(tick);
            return { ...i, status: 'uploaded', progress };
          }
          return { ...i, progress };
        });
      }, 300);
    }
  }
  const remove = (item: FileItem) => (items = items.filter((i) => i.name !== item.name));
</script>

<DemoStage title="FileInput">
  {#snippet intro()}
    <p>
      Pick or drop files; a name with “fail” in it fails at 50 %. Last pick: <output id="state"
        >{last}</output
      >.
    </p>
  {/snippet}

  <section class="grid">
    <FileInput
      label="Attachments"
      multiple
      description="Only .jpg, .png and .pdf files, max 5 MB."
      accept=".jpg,.png,.pdf"
      onfiles={upload}
      {items}
      onremove={remove}
      oncancel={remove}
      onretry={(item) => upload([new File(['x'], item.name.replace(/fail/i, 'ok'))])}
      data-testid="button-m"
    />
    <FileInput
      label="Photos"
      type="dropzone"
      multiple
      required
      onfiles={upload}
      data-testid="dropzone-m"
    />
    <FileInput label="Cover image" size="l" error="Choose an image." data-testid="button-l" />
    <FileInput
      label="Photos"
      size="l"
      type="dropzone"
      error="Add at least one photo."
      data-testid="dropzone-l"
    />
    <FileInput label="Attachments" disabled data-testid="button-disabled" />
    <FileInput label="Photos" type="dropzone" disabled data-testid="dropzone-disabled" />
  </section>
</DemoStage>

<style>
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
    align-items: start;
    gap: var(--space-24) var(--space-16);
  }
</style>
