export default function ToolTable({ changes, onApply }) {
    if (!changes.length) {
      return <p>No tool length changes detected.</p>;
    }
  
    return (
      <table>
        <thead>
          <tr>
            <th>Tool ID</th>
            <th>Old Length</th>
            <th>New Length</th>
          </tr>
        </thead>
        <tbody>
          {changes.map(c => (
            <tr key={c.tool_id}>
              <td>{c.tool_id}</td>
              <td>{c.old}</td>
              <td>{c.new}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }
  