/**
 * Future Roadmap Hook: AWS VM Provisioner Interface.
 * Explicitly marked as planned/disabled — never simulates live AWS VMs before enabled.
 */

export interface VmEnvironmentSpec {
  sessionId: string;
  region: string;
  instanceProfile: 'sandbox-small' | 'sandbox-medium';
}

export interface VmProvisioner {
  readonly status: 'planned' | 'enabled';
  describeCapability(): string;
}

export const awsVmRoadmapHook: VmProvisioner = {
  status: 'planned',
  describeCapability() {
    return 'Planned Future Capability: Isolated AWS VM practice environments are not yet enabled in this release.';
  }
};
