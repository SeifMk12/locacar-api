import * as customerService from '../services/customer.service.js';

export const list = async (_req, res) => res.json(await customerService.list());

export const getById = async (req, res) =>
  res.json(await customerService.getById(req.user, req.validated.params.id));

export const create = async (req, res) =>
  res.status(201).json(await customerService.create(req.validated.body));

export const replace = async (req, res) =>
  res.json(await customerService.update(req.user, req.validated.params.id, req.validated.body));

export const update = async (req, res) =>
  res.json(await customerService.update(req.user, req.validated.params.id, req.validated.body));

export const remove = async (req, res) => {
  await customerService.remove(req.validated.params.id);
  res.status(204).end();
};