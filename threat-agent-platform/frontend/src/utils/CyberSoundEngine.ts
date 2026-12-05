/**
 * Quad Audio Engine (disabled — silent no-op implementation).
 */

class CyberSoundEngine {
  public getMuted(): boolean {
    return true;
  }

  public toggleMute(): boolean {
    return true;
  }

  public tactileClick() {}

  public swarmPulse() {}

  public agentChime(_role: string) {}

  public quarantineSiren() {}

  public triumph() {}
}

export const cyberAudio = new CyberSoundEngine();
export default cyberAudio;
