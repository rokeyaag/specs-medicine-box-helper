/**
 * MedicineBoxAudioController — Centralized LowLatency SFX playback for box lid
 * toggling, dose-time switching, and medicine-taken confirmation.
 *
 * Connections:
 * - Optional @input AudioComponents (auto-created with requireAsset WAVs if omitted)
 *
 * Lifecycle:
 * - onAwake: bind OnStartEvent only
 * - onStart: initialize AudioComponents with Audio.PlaybackMode.LowLatency
 */

const boxToggleTrack = requireAsset("../GeneratedSFX/BoxToggleSfx.wav") as AudioTrackAsset;
const doseSwitchTrack = requireAsset("../GeneratedSFX/DoseSwitchSfx.wav") as AudioTrackAsset;
const medicineTakenTrack = requireAsset("../GeneratedSFX/MedicineTakenSfx.wav") as AudioTrackAsset;

@component
export class MedicineBoxAudioController extends BaseScriptComponent {
    @ui.label('<span style="color: #60A5FA;">MedicineBoxAudioController – Low-latency UI & box SFX</span>')
    @ui.separator

    @ui.group_start("References")
    @input
    @allowUndefined
    @hint("Optional AudioComponent for lid open/close SFX (auto-created if omitted)")
    boxToggleAudio: AudioComponent | null = null;

    @input
    @allowUndefined
    @hint("Optional AudioComponent for dose switch chime (auto-created if omitted)")
    doseSwitchAudio: AudioComponent | null = null;

    @input
    @allowUndefined
    @hint("Optional AudioComponent for medicine taken chime (auto-created if omitted)")
    medicineTakenAudio: AudioComponent | null = null;
    @ui.group_end

    @ui.separator
    @ui.group_start("Settings")
    @input
    @widget(new SliderWidget(0, 1, 0.05))
    @hint("Master volume multiplier for interaction SFX")
    sfxVolume: number = 0.8;
    @ui.group_end

    private initialized: boolean = false;

    onAwake(): void {
        this.createEvent("OnStartEvent").bind(() => this.onStart());
    }

    private onStart(): void {
        this.ensureAudioComponents();
    }

    public playBoxToggle(): void {
        this.ensureAudioComponents();
        this.playOneShot(this.boxToggleAudio);
    }

    public playDoseSwitch(): void {
        this.ensureAudioComponents();
        this.playOneShot(this.doseSwitchAudio);
    }

    public playMedicineTaken(): void {
        this.ensureAudioComponents();
        this.playOneShot(this.medicineTakenAudio);
    }

    private ensureAudioComponents(): void {
        if (this.initialized) {
            return;
        }
        this.initialized = true;
        this.boxToggleAudio = this.configureChannel(this.boxToggleAudio, "BoxToggleSfx", boxToggleTrack);
        this.doseSwitchAudio = this.configureChannel(this.doseSwitchAudio, "DoseSwitchSfx", doseSwitchTrack);
        this.medicineTakenAudio = this.configureChannel(this.medicineTakenAudio, "MedicineTakenSfx", medicineTakenTrack);
    }

    private configureChannel(
        existing: AudioComponent | null,
        childName: string,
        track: AudioTrackAsset
    ): AudioComponent {
        let audio = existing;
        if (!audio || isNull(audio)) {
            const child = global.scene.createSceneObject(childName);
            child.setParent(this.getSceneObject());
            audio = child.createComponent("Component.AudioComponent") as AudioComponent;
        }
        if (!audio.audioTrack) {
            audio.audioTrack = track;
        }
        audio.playbackMode = Audio.PlaybackMode.LowLatency;
        audio.volume = this.sfxVolume;
        return audio;
    }

    private playOneShot(audio: AudioComponent | null): void {
        if (!audio || isNull(audio)) {
            return;
        }
        if (audio.isPlaying()) {
            audio.stop(false);
        }
        audio.volume = this.sfxVolume;
        audio.play(1);
    }
}
