// SelectionGroup and FileInput through the DOM (code inputs plan C18, C19)
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import SelectionGroup from '../src/lib/field/SelectionGroup.svelte';
import FileInput from '../src/lib/file-input/FileInput.svelte';
import { formatBytes } from '../src/lib/file-input/bytes.js';

const options = createRawSnippet(() => ({
  render: () =>
    '<div><label><input type="radio" name="d" value="a" /> A</label><label><input type="radio" name="d" value="b" /> B</label></div>'
}));

describe('SelectionGroup', () => {
  it('a fieldset named by its legend; checkboxes stay a plain group', () => {
    const { container } = render(SelectionGroup, {
      label: 'Notify me',
      description: 'Pick any.',
      children: options
    });
    const group = screen.getByRole('group', { name: 'Notify me' });
    expect(group.tagName).toBe('FIELDSET');
    expect(group.getAttribute('aria-invalid')).toBeNull();
    expect(document.getElementById(group.getAttribute('aria-describedby')!)?.textContent).toBe(
      'Pick any.'
    );
    expect(container.querySelector('.eds-field__options')?.getAttribute('data-layout')).toBe(
      'vertical'
    );
  });

  it('radio: a radiogroup carrying required and the error; disabled reaches the options', () => {
    render(SelectionGroup, {
      label: 'Delivery',
      type: 'radio',
      direction: 'horizontal',
      required: true,
      error: 'Choose one.',
      disabled: true,
      children: options
    });
    const group = screen.getByRole('radiogroup', { name: /Delivery/ });
    expect(group.getAttribute('aria-required')).toBe('true');
    expect(group.getAttribute('aria-invalid')).toBe('true');
    expect(document.getElementById(group.getAttribute('aria-describedby')!)?.textContent).toContain(
      'Choose one.'
    );
    for (const radio of screen.getAllByRole('radio'))
      expect((radio as HTMLInputElement).matches(':disabled')).toBe(true);
  });

  it('tag: a wrapping row', () => {
    const { container } = render(SelectionGroup, {
      label: 'Filters',
      type: 'tag',
      children: options
    });
    expect(container.querySelector('.eds-field__options')?.getAttribute('data-layout')).toBe(
      'wrap'
    );
  });
});

describe('FileInput', () => {
  it('a file input named by the label; the button shows what was picked', async () => {
    const onfiles = vi.fn();
    const { container } = render(FileInput, { label: 'Attachments', onfiles, accept: '.pdf' });
    const input = container.querySelector('input[type=file]') as HTMLInputElement;
    expect(screen.getByLabelText('Attachments')).toBe(input);
    expect(input.accept).toBe('.pdf');
    expect(screen.getByText('No file chosen')).toBeTruthy();
    const file = new File(['hello'], 'Report.pdf', { type: 'application/pdf' });
    Object.defineProperty(input, 'files', { value: [file], configurable: true });
    await fireEvent.change(input);
    expect(onfiles).toHaveBeenCalledWith([file]);
    expect(screen.getByText('Report.pdf')).toBeTruthy();
    expect(screen.getByRole('status').textContent).toBe('Report.pdf chosen');
  });

  it('the dropzone takes dropped files and shows Drag over', async () => {
    const onfiles = vi.fn();
    const { container } = render(FileInput, {
      label: 'Photos',
      type: 'dropzone',
      multiple: true,
      onfiles
    });
    const zone = container.querySelector('.eds-file__dropzone') as HTMLElement;
    expect(zone.getAttribute('aria-labelledby')).toMatch(/label/);
    await fireEvent.dragOver(zone);
    expect(zone.hasAttribute('data-over')).toBe(true);
    expect(zone.textContent).toContain('Drop to upload');
    const files = [new File(['a'], 'a.png'), new File(['b'], 'b.png')];
    await fireEvent.drop(zone, { dataTransfer: { files } });
    expect(onfiles).toHaveBeenCalledWith(files);
    expect(zone.hasAttribute('data-over')).toBe(false);
  });

  it('rows by status, with Remove, Cancel and Retry', async () => {
    const onremove = vi.fn();
    const oncancel = vi.fn();
    const onretry = vi.fn();
    render(FileInput, {
      label: 'Files',
      items: [
        { name: 'a.pdf', size: 1_300_000 },
        { name: 'b.pdf', status: 'uploading', progress: 45 },
        { name: 'c.pdf', status: 'error', error: 'Too big' }
      ],
      onremove,
      oncancel,
      onretry
    });
    expect(screen.getByText('1.3 MB')).toBeTruthy();
    expect(screen.getByText('Uploading… 45%')).toBeTruthy();
    expect(screen.getByText('Too big')).toBeTruthy();
    await fireEvent.click(screen.getByRole('button', { name: 'Remove a.pdf' }));
    await fireEvent.click(screen.getByRole('button', { name: 'Cancel b.pdf' }));
    await fireEvent.click(screen.getByRole('button', { name: 'Retry c.pdf' }));
    expect(onremove).toHaveBeenCalledWith(expect.objectContaining({ name: 'a.pdf' }));
    expect(oncancel).toHaveBeenCalledWith(expect.objectContaining({ name: 'b.pdf' }));
    expect(onretry).toHaveBeenCalledWith(expect.objectContaining({ name: 'c.pdf' }));
    expect(screen.queryByRole('button', { name: 'Remove b.pdf' })).toBeNull();
  });

  it('formats sizes', () => {
    expect(formatBytes(12, 'en')).toBe('12 B');
    expect(formatBytes(820_000, 'en')).toBe('820 kB');
    expect(formatBytes(1_300_000, 'fi')).toBe('1,3 MB');
  });
});
