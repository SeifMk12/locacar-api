import * as vehicleService from '../services/vehicle.service.js';

export const list = async (req, res) => res.json(await vehicleService.list(req.validated.query));

export const getById = async (req, res) =>
  res.json(await vehicleService.getById(req.validated.params.id));

export const create = async (req, res) =>
  res.status(201).json(await vehicleService.create(req.validated.body));

export const replace = async (req, res) =>
  res.json(await vehicleService.replace(req.validated.params.id, req.validated.body));

export const update = async (req, res) =>
  res.json(await vehicleService.update(req.validated.params.id, req.validated.body));

export const remove = async (req, res) => {
  await vehicleService.remove(req.validated.params.id);
  res.status(204).end();
};