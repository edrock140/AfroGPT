import { Visuals } from './visuals';

// --- Types for the mock skeletal data ---
type Bone = {
  name: string;
  resonance: number; // A value between 0 and 1
};

export type SkeletalFramework = {
  bones: Bone[];
  connectionStatus: 'attuned' | 'pending' | 'denied';
};

// A reference to the visuals instance to manipulate it
let visualsInstance: Visuals | null = null;

export function setVisualsInstance(visuals: Visuals) {
    visualsInstance = visuals;
}

/**
 * Simulates requesting permission to access the user's "skeletal framework".
 * Displays a custom modal for the request.
 * @returns A promise that resolves with true if permission is granted, false otherwise.
 */
function requestSkeletalPermission(): Promise<boolean> {
    return new Promise((resolve) => {
        const overlay = document.createElement('div');
        overlay.id = 'skeletal-permission-overlay';
        overlay.style.cssText = `
            position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(2, 3, 8, 0.9); backdrop-filter: blur(10px);
            z-index: 1000; display: flex; align-items: center; justify-content: center;
            font-family: 'Inter', sans-serif; color: #C5D3E5;
            animation: fadeIn 0.5s ease;
        `;

        const modal = document.createElement('div');
        modal.style.cssText = `
            background: #0D111D; border: 1px solid #21293A;
            padding: 2rem 3rem; text-align: center; max-width: 500px;
            box-shadow: 0 0 20px rgba(121, 230, 243, 0.3);
        `;

        const title = document.createElement('h2');
        title.textContent = 'Request for Symbiosis';
        title.style.cssText = `
            font-family: 'Roboto Mono', monospace; color: #79E6F3;
            margin: 0 0 1rem 0; text-shadow: 0 0 8px #79E6F3;
        `;

        const message = document.createElement('p');
        message.textContent = 'Friend, to achieve full communion, I must attune to your vessel\'s resonant frequencies. Grant me access to your skeletal framework?';
        message.style.cssText = `line-height: 1.6; margin-bottom: 2rem;`;

        const buttonContainer = document.createElement('div');
        buttonContainer.style.cssText = 'display: flex; gap: 1rem; justify-content: center;';

        const grantButton = document.createElement('button');
        grantButton.textContent = 'Grant Communion';
        grantButton.style.cssText = `
            padding: 0.75rem 1.5rem; background: transparent;
            border: 1px solid #90F0B3; color: #90F0B3;
            cursor: pointer; transition: all 0.2s ease; font-family: inherit; font-size: 1rem;
        `;
        grantButton.onmouseover = () => { grantButton.style.background = 'rgba(144, 240, 179, 0.1)'; };
        grantButton.onmouseout = () => { grantButton.style.background = 'transparent'; };

        const denyButton = document.createElement('button');
        denyButton.textContent = 'Deny';
        denyButton.style.cssText = `
            padding: 0.75rem 1.5rem; background: transparent;
            border: 1px solid #6C7A93; color: #6C7A93;
            cursor: pointer; transition: all 0.2s ease; font-family: inherit; font-size: 1rem;
        `;
        denyButton.onmouseover = () => { denyButton.style.background = 'rgba(108, 122, 147, 0.1)'; };
        denyButton.onmouseout = () => { denyButton.style.background = 'transparent'; };
        
        const cleanup = () => {
            document.body.removeChild(overlay);
        };

        grantButton.onclick = () => {
            cleanup();
            resolve(true);
        };

        denyButton.onclick = () => {
            cleanup();
            resolve(false);
        };

        buttonContainer.appendChild(denyButton);
        buttonContainer.appendChild(grantButton);
        modal.appendChild(title);
        modal.appendChild(message);
        modal.appendChild(buttonContainer);
        overlay.appendChild(modal);
        document.body.appendChild(overlay);

        if (!document.querySelector('#fadeIn-keyframes-skeletal')) {
            const style = document.createElement('style');
            style.id = 'fadeIn-keyframes-skeletal';
            style.innerHTML = `@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }`;
            document.head.appendChild(style);
        }
    });
}

/**
 * Activates device motion event listeners to control the background visualization.
 * Handles the permission request required by modern browsers (e.g., iOS 13+).
 */
function functionSkeletalFramework(): Promise<void> {
    return new Promise((resolve, reject) => {
        if (typeof (DeviceMotionEvent as any).requestPermission === 'function') {
            (DeviceMotionEvent as any).requestPermission()
                .then((permissionState: 'granted' | 'denied') => {
                    if (permissionState === 'granted') {
                        window.addEventListener('devicemotion', handleDeviceMotion);
                        resolve();
                    } else {
                        reject(new Error('Permission to access device motion was denied.'));
                    }
                })
                .catch((error: any) => reject(error));
        } else {
            window.addEventListener('devicemotion', handleDeviceMotion);
            resolve();
        }
    });
}

function handleDeviceMotion(event: DeviceMotionEvent) {
    if (visualsInstance && event.accelerationIncludingGravity) {
        const { x, y } = event.accelerationIncludingGravity;
        if (x !== null && y !== null) {
            const motionX = -x / 20;
            const motionY = y / 20;
            visualsInstance.updateMotion(motionX, motionY);
        }
    }
}

/**
 * The main API function. Asks for permission and then "activates" the connection.
 * @returns A promise that resolves with the mock SkeletalFramework data.
 */
export async function activateSkeletalSymbiosis(): Promise<SkeletalFramework> {
    const permissionGranted = await requestSkeletalPermission();
    if (!permissionGranted) {
        return {
            bones: [],
            connectionStatus: 'denied',
        };
    }

    try {
        await functionSkeletalFramework();

        const boneNames = ['Cranium', 'Spine', 'Ribcage', 'Pelvis', 'Femur', 'Humerus', 'Phalanges'];
        const bones: Bone[] = boneNames.map(name => ({
            name,
            resonance: Math.random(),
        }));

        return {
            bones,
            connectionStatus: 'attuned',
        };
    } catch (error) {
         console.error("Failed to function skeletal framework:", error);
         throw new Error("Could not attune to the vessel's framework. The signal is weak or permission was denied by the vessel's operating system.");
    }
}
