/** The newest day lives at the home page; older days at /day/YYYY-MM-DD. `days` is newest first. */
export const dayHref = (date: string, days: string[]) => (date === days[0] ? "/" : `/day/${date}`);
