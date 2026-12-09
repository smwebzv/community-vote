import { BadRequestException } from '@nestjs/common';

export type BallotOption = {
  name?: string;
  shortBio?: string | null;
  whyElectMe?: string | null;
  photoUrl?: string | null;
};

export type BallotQuestionInput = {
  title?: string;
  candidates?: BallotOption[];
};

export type PreparedQuestion = {
  title: string;
  options: {
    name: string;
    shortBio: string | null;
    whyElectMe: string | null;
    photoUrl: string | null;
  }[];
};

const clean = (value?: string | null) => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
};

/**
 * A ballot is a list of questions. Older clients send a flat candidate list,
 * which becomes one question named after the election.
 */
export function prepareQuestions(input: {
  title?: string;
  candidates?: BallotOption[];
  questions?: BallotQuestionInput[];
}): PreparedQuestion[] {
  const source = input.questions?.length
    ? input.questions
    : [{ title: input.title, candidates: input.candidates }];

  const questions = source.map((question) => ({
    title: (question.title || input.title || '').trim(),
    options: (question.candidates ?? [])
      .map((option) => ({
        name: option.name?.trim() ?? '',
        shortBio: clean(option.shortBio),
        whyElectMe: clean(option.whyElectMe),
        photoUrl: clean(option.photoUrl),
      }))
      .filter((option) => option.name.length > 0),
  }));

  if (
    questions.length === 0 ||
    questions.some((question) => !question.title || question.options.length < 2)
  ) {
    throw new BadRequestException(
      'Each question needs a title and at least two options',
    );
  }

  return questions;
}
