import { table as api } from 'hacker-ui';
import { Table } from 'hacker-ui/react';
import Example from '../examples/Table';
import code from '../examples/Table.tsx?raw';
import { Row, Variants } from '../Section';

const builds = [
  ['#1284', 'main', 'Passed', '1m 12s', '2.1 MB'],
  ['#1283', 'fix/focus-ring', 'Passed', '1m 09s', '2.1 MB'],
  ['#1282', 'feat/drawer', 'Failed', '0m 41s', 'n/a'],
  ['#1281', 'main', 'Passed', '1m 15s', '2.0 MB'],
];

function Demo() {
  return (
    <>
      <Row label="Plain" layout="block">
        <Example />
      </Row>
      <Row label="Pick" layout="block">
        <Variants name="table" recipe={api}>
          {({ striped }) => (
            <Table striped={striped as boolean}>
              <thead>
                <tr>
                  <th>Build</th>
                  <th>Branch</th>
                  <th>Result</th>
                </tr>
              </thead>
              <tbody>
                {builds.slice(0, 3).map((build) => (
                  <tr key={build[0]}>
                    {build.slice(0, 3).map((cell, index) => (
                      <td key={index}>{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Variants>
      </Row>
      <Row label="Striped" layout="block">
        <Table striped>
          <thead>
            <tr>
              <th>Build</th>
              <th>Branch</th>
              <th>Result</th>
              <th>Time</th>
              <th>Output</th>
            </tr>
          </thead>
          <tbody>
            {builds.map((build) => (
              <tr key={build[0]}>
                {build.map((cell, index) => (
                  <td key={index}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </Table>
      </Row>
    </>
  );
}

export const tableSection = {
  id: 'table',
  title: 'Table',
  group: 'Data',
  api: ['table', api] as const,
  summary: 'A native table, plain or striped, in a container that scrolls sideways instead of the page.',
  code,
  Demo,
};
