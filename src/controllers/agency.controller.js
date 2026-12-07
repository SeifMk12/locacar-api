import * as agencyService from '../services/agency.service.js';

export const list = async (_req, res) => res.json(await agencyService.list());

export const getById = async (req, res) =>
  res.json(await agencyService.getById(req.validated.params.id));

export const create = async (req, res) =>
  res.status(201).json(await agencyService.create(req.validated.body));

export const replace = async (req, res) =>
  res.json(await agencyService.replace(req.validated.params.id, req.validated.body));

export const update = async (req, res) =>
  res.json(await agencyService.update(req.validated.params.id, req.validated.body));

export const remove = async (req, res) => {
  await agencyService.remove(req.validated.params.id);
  res.status(204).end();
};