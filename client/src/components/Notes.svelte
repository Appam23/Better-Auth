<script>
  import { authClient } from "../lib/auth-client.js";

  const session = authClient.useSession();
  const backendUrl = import.meta.env.SSR
    ? import.meta.env.PUBLIC_BACKEND_URL || "http://localhost:3000/api"
    : import.meta.env.PUBLIC_BACKEND_URL ||
      (import.meta.env.DEV
        ? "http://localhost:3000/api"
        : `${window.location.origin}/api`);
  let notes = $state([]);
  let newNote = $state("");
  let loading = $state(false);
  let pageLoading = $state(true);
  let error = $state("");

  async function fetchNotes() {
    error = "";

    try {
      const res = await fetch(`${backendUrl}/notes`, {
        credentials: "include"
      });

      if (!res.ok) {
        throw new Error(
          res.status === 401
            ? "Your session has expired. Please sign in again."
            : "Failed to fetch notes"
        );
      }

      notes = await res.json();
    } catch (err) {
      error = err instanceof Error ? err.message : "Failed to fetch notes";
    } finally {
      pageLoading = false;
    }
  }

  $effect(() => {
    if ($session.isPending) {
      return;
    }

    if ($session.data?.user) {
      void fetchNotes();
    } else {
      notes = [];
      pageLoading = false;
    }
  });

  async function addNote(event) {
    event.preventDefault();
    if (!newNote.trim()) {
      error = "Content is required";
      return;
    }

    loading = true;
    error = "";

    try {
      const res = await fetch(`${backendUrl}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ content: newNote.trim() })
      });

      if (!res.ok) {
        throw new Error(
          res.status === 401
            ? "Your session has expired. Please sign in again."
            : "Failed to create note"
        );
      }

      const note = await res.json();
      notes = [note, ...notes];
      newNote = "";
    } catch (err) {
      error = err instanceof Error ? err.message : "Failed to create note";
    } finally {
      loading = false;
    }
  }
</script>

<div class="notes-container">
  <h1>My Notes</h1>

  {#if $session.isPending || pageLoading}
    <p>Loading...</p>
  {:else if !$session.data?.user}
    <p>
      Sign in to create and view your notes.
      <a href="/login">Sign in or create an account</a>
    </p>
  {:else}
    {#if error}
      <p class="error" role="alert">{error}</p>
    {/if}

    <form onsubmit={addNote} class="note-form">
      <textarea
        bind:value={newNote}
        placeholder="Write a new note..."
        rows="4"
        required
      ></textarea>
      <button type="submit" disabled={loading}>
        {loading ? "Adding..." : "Add Note"}
      </button>
    </form>

    <div class="notes-list">
      {#if notes.length === 0}
        <p class="empty">No notes yet. Create your first note above!</p>
      {:else}
        {#each notes as note (note.id)}
          <div class="note-card">
            <p class="note-content">{note.content}</p>
            <p class="note-date">
              {new Date(note.createdAt).toLocaleDateString()} at {new Date(
                note.createdAt
              ).toLocaleTimeString()}
            </p>
          </div>
        {/each}
      {/if}
    </div>
  {/if}
</div>

<style>
  .notes-container {
    max-width: 800px;
    margin: 2rem auto;
    padding: 0 1rem;
  }

  h1 {
    margin-bottom: 2rem;
    color: #333;
  }

  .error {
    color: #dc3545;
    background: #f8d7da;
    padding: 0.75rem;
    border-radius: 4px;
    margin-bottom: 1rem;
  }

  .note-form {
    background: white;
    padding: 1.5rem;
    border-radius: 8px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    margin-bottom: 2rem;
  }

  textarea {
    width: 100%;
    padding: 0.75rem;
    border: 1px solid #ccc;
    border-radius: 4px;
    font-size: 1rem;
    font-family: inherit;
    resize: vertical;
    margin-bottom: 1rem;
  }

  textarea:focus {
    outline: none;
    border-color: #007bff;
    box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.25);
  }

  button {
    padding: 0.75rem 1.5rem;
    background: #007bff;
    color: white;
    border: none;
    border-radius: 4px;
    font-size: 1rem;
    cursor: pointer;
    transition: background 0.2s;
  }

  button:hover:not(:disabled) {
    background: #0056b3;
  }

  button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .notes-list {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .empty {
    text-align: center;
    color: #6c757d;
    padding: 2rem;
    background: white;
    border-radius: 8px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }

  .note-card {
    background: white;
    padding: 1.5rem;
    border-radius: 8px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    transition: box-shadow 0.2s;
  }

  .note-card:hover {
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
  }

  .note-content {
    margin: 0 0 1rem 0;
    line-height: 1.6;
    white-space: pre-wrap;
    word-wrap: break-word;
  }

  .note-date {
    margin: 0;
    font-size: 0.875rem;
    color: #6c757d;
  }
</style>
