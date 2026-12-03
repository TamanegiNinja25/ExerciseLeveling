-- The app never signs users in, so only the anon role needs the write API.
revoke execute on function public.submit_score(uuid, text, text, integer, text, integer, integer, integer, integer, text) from authenticated;
revoke execute on function public.leave_leaderboard(uuid, text) from authenticated;
