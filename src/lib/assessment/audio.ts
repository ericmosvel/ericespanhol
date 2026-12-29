// Decode before reserving a play, so a failed download costs no attempt.
export async function prepareAudio(path: string) {
  const context = new AudioContext();
  try {
    await context.resume();
    const response = await fetch(`${import.meta.env.BASE_URL.replace(/\/$/,'')}/audios/${path}`,{
      signal:AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error('Audio unavailable');
    const source = context.createBufferSource();
    source.buffer = await context.decodeAudioData(await response.arrayBuffer());
    source.connect(context.destination);
    return {
      close:() => context.close(),
      play:() => new Promise<void>(resolve => {
        source.onended = () => resolve();
        source.start();
      }),
    };
  } catch (error) {
    await context.close();
    throw error;
  }
}
