<script>
  import { authClient } from "../lib/auth-client.js";

  const session = authClient.useSession();
  let error = $state("");

  async function signOut() {
    error = "";

    try {
      const result = await authClient.signOut();
      if (result.error) {
        error = result.error.message;
        return;
      }

      window.location.assign("/");
    } catch (err) {
      error = err instanceof Error ? err.message : "Unable to sign out";
    }
  }
</script>

<header>
  <nav>
    <a href="/">Home</a>
    <a href="/notes">Notes</a>
    {#if $session.isPending}
      <span>Checking session...</span>
    {:else if $session.data?.user}
      <span>{$session.data.user.name}</span>
      <button type="button" onclick={signOut}>Sign out</button>
    {:else}
      <a href="/login">Sign in</a>
    {/if}
  </nav>
  {#if error}
    <p class="error" role="alert">{error}</p>
  {/if}
</header>

<style>
  header {
    background: #333;
    color: white;
    padding: 1rem;
    font-size: 1.2em;
  }

  nav {
    max-width: 1200px;
    margin: 0 auto;
    display: flex;
    gap: 2rem;
  }

  nav a {
    color: white;
    text-decoration: none;
  }

  nav a:hover {
    color: #ccc;
  }

  nav button {
    padding: 0;
    border: 0;
    background: none;
    color: white;
    font: inherit;
    cursor: pointer;
  }

  nav button:hover {
    color: #ccc;
  }

  .error {
    max-width: 1200px;
    margin: 0.5rem auto 0;
    color: #ffc2c2;
  }
</style>
