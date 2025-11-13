
import sys
from faster_whisper import WhisperModel

def transcribe_audio(audio_path):
    """
    Transcribes an audio file using the faster-whisper model.
    """
    try:
        model = WhisperModel("tiny", device="cpu")
        segments, info = model.transcribe(
            audio_path,
            beam_size=1,
            vad_filter=False,
            initial_prompt="Umm, uh, hmm, like, you know, so, okay, right, ah, oh, well, anyway, yeah, no, I mean, I guess, sort of, kind of, just, really, very, pretty, quite, actually, basically, literally, honestly, seriously, definitely, absolutely, totally, completely, exactly, precisely, clearly, obviously, apparently, seemingly, probably, possibly, maybe, perhaps, almost, nearly, roughly, approximately, generally, usually, often, sometimes, rarely, never, always, ever, hardly, scarcely, barely, merely, simply, only, even, also, too, as well, either, neither, both, and, or, but, so, for, nor, yet, although, though, even though, while, whereas, if, unless, until, when, whenever, where, wherever, why, how, what, whatever, who, whoever, whom, whomever, whose, which, whichever, that, this, these, those, here, there, everywhere, nowhere, somewhere, anywhere, inside, outside, above, below, over, under, near, far, up, down, in, out, on, off, to, from, with, without, before, after, during, since, until, by, at, about, against, among, around, as, beside, besides, between, beyond, despite, except, for, from, in, into, like, of, off, on, onto, opposite, out, outside, over, past, per, plus, regarding, round, save, since, than, through, throughout, till, to, toward, towards, under, underneath, unlike, until, up, upon, versus, via, with, within, without, according to, ahead of, along with, apart from, as for, as of, as regards, as to, aside from, because of, by means of, by way of, close to, due to, except for, in accordance with, in addition to, in case of, in front of, in lieu of, in place of, in regard to, in relation to, in spite of, instead of, on account of, on behalf of, on top of, prior to, with reference to, with regard to, with respect to",
            word_timestamps=True
        )

        for segment in segments:
            print(f"[{segment.start:.2f}s -> {segment.end:.2f}s] {segment.text}")
    except Exception as e:
        print(f"Python Error: {e}", file=sys.stderr)


if __name__ == "__main__":
    if len(sys.argv) > 1:
        audio_file = sys.argv[1]
        transcribe_audio(audio_file)
    else:
        print("Python Error: No audio file path provided.", file=sys.stderr)
