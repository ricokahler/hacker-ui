import { Button, Tooltip } from 'hacker-ui/react';
import { Download } from '../icons';

export default function Example() {
  return (
    <Tooltip>
      <Button variant="ghost" icon aria-label="Download" aria-describedby="download-tip">
        <Download />
      </Button>
      <Tooltip.Tip id="download-tip">Download the build, 2.1 MB</Tooltip.Tip>
    </Tooltip>
  );
}
