import { NavList } from 'hacker-ui/react';

export default function Example() {
  return (
    <NavList aria-label="Project">
      <NavList.Heading id="project-nav">Project</NavList.Heading>
      <NavList.List aria-labelledby="project-nav">
        <NavList.Link href="#nav-list" current="page">
          Overview
        </NavList.Link>
        <NavList.Link href="#nav-list">Deployments</NavList.Link>
        <NavList.Link href="#nav-list">Settings</NavList.Link>
      </NavList.List>
    </NavList>
  );
}
