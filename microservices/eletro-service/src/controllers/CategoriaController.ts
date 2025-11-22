import type { Request, Response } from "express";
import Categoria from "../models/categoriaModel";
import Eletronico from "../models/EletroModel";

export const buscarTodasCategorias = async (req: Request, res: Response) => {
  try {
    const categorias = await Categoria.findAll();

    const categoriasComCount = await Promise.all(
      categorias.map(async (cat: any) => {
        const count = await Eletronico.count({
          where: { categoria_id: cat.id },
        });

        return {
          id: cat.id,
          nome: cat.nome,
          count,
        };
      })
    );

    res.status(200).json(categoriasComCount);
  } catch (error: any) {
    res.status(500).json({
      error: "Erro ao buscar categorias",
      details: error.message || "Erro desconhecido",
    });
  }
};

export const buscarCategoriaPorId = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const categoria = await Categoria.findByPk(id);
    if (!categoria) {
      return res.status(404).json({ error: "Categoria não encontrada" });
    }

    res.status(200).json(categoria);
  } catch (error: any) {
    res.status(500).json({
      error: "Erro ao buscar categoria",
      details: error.message || "Erro desconhecido",
    });
  }
};

export const criarCategoria = async (req: Request, res: Response) => {
  try {
    const dados = {
      nome: req.body.nome,
    };

    const novaCategoria = await Categoria.create(dados);
    res.status(201).json(novaCategoria);
  } catch (error: any) {
    res.status(500).json({
      error: "Erro ao criar categoria",
      details: error.message || "Erro desconhecido",
    });
  }
};

export const atualizarCategoria = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const categoria = await Categoria.findByPk(id);
    if (!categoria) {
      return res.status(404).json({ error: "Categoria não encontrada" });
    }

    const dados = {
      nome: req.body.nome,
    };

    await categoria.update(dados);
    res.status(200).json(categoria);
  } catch (error: any) {
    res.status(500).json({
      error: "Erro ao atualizar categoria",
      details: error.message || "Erro desconhecido",
    });
  }
};

export const deletarCategoria = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const categoria = await Categoria.findByPk(id);
    if (!categoria) {
      return res.status(404).json({ error: "Categoria não encontrada" });
    }

    await categoria.destroy();
    res.status(204).send();
  } catch (error: any) {
    res.status(500).json({
      error: "Erro ao deletar categoria",
      details: error.message || "Erro desconhecido",
    });
  }
};
