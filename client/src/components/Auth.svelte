<script>
  import { authClient } from "../lib/auth-client.js";

  const session = authClient.useSession();
  let name = $state("");
  let email = $state("");
  let password = $state("");
  let mode = $state("sign-in");
  let loading = $state(false);
  let error = $state("");

  async function submit(event) {
    event.preventDefault();
    loading = true;
    error = "";

    try {
      const result =
        mode === "sign-up"
          ? await authClient.signUp.email({
              name: name.trim(),
              email: email.trim(),
              password
            })
          : await authClient.signIn.email({
              email: email.trim(),
              password
            });

      if (result.error) {
        error = result.error.message;
        return;
      }

      window.location.assign("/notes");
    } catch (err) {
      error = err instanceof Error ? err.message : "Authentication failed";
    } finally {
      loading = false;
    }
  }
</script>

<section class="auth-container">
  {#if $session.isPending}
    <p>Checking your session...</p>
  {:else if $session.data?.user}
    <h1>You are signed in</h1>
    <p>Signed in as {$session.data.user.email}</p>
    <a href="/notes">Go to your notes</a>
  {:else}
    <h1>{mode === "sign-up" ? "Create an account" : "Sign in"}</h1>

    {#if error}
      <p class="error" role="alert">{error}</p>
    {/if}

    <form onsubmit={submit}>
      {#if mode === "sign-up"}
        <label>
          Name
          <input bind:value={name} autocomplete="name" required />
        </label>
      {/if}

      <label>
        Email
        <input
          bind:value={email}
          type="email"
          autocomplete="email"
          required
        />
      </label>

      <label>
        Password
        <input
          bind:value={password}
          type="password"
          autocomplete={mode === "sign-up" ? "new-password" : "current-password"}
          minlength="8"
          required
        />
      </label>

      <button type="submit" disabled={loading}>
        {loading
          ? "Please wait..."
          : mode === "sign-up"
            ? "Create account"
            : "Sign in"}
      </button>
    </form>

    <p>
      {mode === "sign-up" ? "Already have an account?" : "New here?"}
      <button
        class="mode-toggle"
        type="button"
        onclick={() => {
          mode = mode === "sign-up" ? "sign-in" : "sign-up";
          error = "";
        }}
      >
        {mode === "sign-up" ? "Sign in" : "Create an account"}
      </button>
    </p>
  {/if}
</section>

<style>
  .auth-container {
    max-width: 440px;
    margin: 3rem auto;
    padding: 1.5rem;
    background: white;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }

  form {
    display: grid;
    gap: 1rem;
  }

  label {
    display: grid;
    gap: 0.4rem;
  }

  input {
    padding: 0.7rem;
    border: 1px solid #ccc;
    border-radius: 4px;
    font: inherit;
  }

  form button {
    padding: 0.75rem;
    border: 0;
    border-radius: 4px;
    background: #007bff;
    color: white;
    font: inherit;
    cursor: pointer;
  }

  button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .mode-toggle {
    padding: 0;
    border: 0;
    background: none;
    color: #0056b3;
    font: inherit;
    text-decoration: underline;
    cursor: pointer;
  }

  .error {
    padding: 0.75rem;
    border-radius: 4px;
    background: #f8d7da;
    color: #842029;
  }
</style>
