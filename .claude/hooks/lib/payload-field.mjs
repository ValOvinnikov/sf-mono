// Prints each named dot-path field of the hook payload on stdin on its own line, empty when missing, null, false or unparsable.
let input = '';
process.stdin.on('data', (chunk) => (input += chunk));
process.stdin.on('end', () => {
  let payload = {};
  try {
    payload = JSON.parse(input);
  } catch {
    payload = {};
  }
  const values = process.argv.slice(2).map((path) => {
    const value = path
      .split('.')
      .reduce((node, key) => (node == null ? undefined : node[key]), payload);
    return value == null || value === false ? '' : String(value);
  });
  process.stdout.write(values.join('\n'));
});
